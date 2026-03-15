const express = require("express");
const Payment = require("../models/Payment");
const Tournament = require("../models/Tournament");
const { protect, admin } = require("../middleware/auth");
const { cfConfig, paymentGateway } = require("../config/cashfree");
const { CFOrderRequest, CFCustomerDetails } = require("cashfree-pg-sdk-nodejs");
const router = express.Router();

// Create Payment Order with Cashfree
router.post("/", protect, async (req, res) => {
  try {
    const { tournamentId, amount } = req.body;
    
    // Verify tournament exists
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    // Check if user already has a payment for this tournament
    const existingPayment = await Payment.findOne({
      user: req.user._id,
      tournament: tournamentId
    });

    if (existingPayment) {
      return res.status(400).json({ message: 'Payment already exists for this tournament' });
    }

    const paymentAmount = Number(amount || tournament.price || 0);

    // Build Cashfree order request using SDK models
    const customerDetails = new CFCustomerDetails();
    customerDetails.customerId = req.user._id.toString();
    customerDetails.customerName = req.user.name;
    customerDetails.customerEmail = req.user.email;
    customerDetails.customerPhone = req.user.phone || "9999999999";

    const cfOrderRequest = new CFOrderRequest();
    cfOrderRequest.orderAmount = paymentAmount;
    cfOrderRequest.orderCurrency = "INR";
    cfOrderRequest.customerDetails = customerDetails;

    // Create order via Cashfree SDK
    const orderResp = await paymentGateway.orderCreate(cfConfig, cfOrderRequest);
    const paymentSessionId = orderResp?.cfOrder?.paymentSessionId || null;
    const orderId = orderResp?.cfOrder?.orderId || null;

    // Create payment record in database
    const payment = new Payment({
      user: req.user._id,
      tournament: tournamentId,
      amount: paymentAmount,
      status: "Pending",
      cashfreeOrderId: orderId,
      cashfreePaymentUrl: paymentSessionId ? `https://payments.cashfree.com/order/#/${paymentSessionId}` : null
    });
    
    await payment.save();
    
    const populatedPayment = await Payment.findById(payment._id)
      .populate("user", "name email")
      .populate("tournament", "title date location");
    
    res.json({
      ...populatedPayment.toObject(),
      paymentUrl: paymentSessionId ? `https://payments.cashfree.com/order/#/${paymentSessionId}` : null,
      orderId: orderId,
      paymentSessionId: paymentSessionId,
    });
  } catch (err) {
    console.error('Payment creation error:', err);
    res.status(400).json({ error: err.message });
  }
});

// Get All Payments (admin only)
router.get("/", protect, admin, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("user", "name email")
      .populate("tournament", "title date location");
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get User's Payments
router.get("/user", protect, async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate("tournament", "title date location")
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Payment by ID
router.get("/:id", protect, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate("user", "name email")
      .populate("tournament", "title date location");
    
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    
    // Check if user owns this payment or is admin
    if (payment.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Payment Status (admin only)
router.put("/:id/status", protect, admin, async (req, res) => {
  try {
    const { status } = req.body;
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("user", "name email").populate("tournament", "title date location");
    
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.json(payment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Verify Payment Status
router.get("/verify/:orderId", protect, async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Get payment from database
    const payment = await Payment.findOne({ cashfreeOrderId: orderId })
      .populate("user", "name email")
      .populate("tournament", "title date location");
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Check if user owns this payment
    if (payment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get payment status from Cashfree
    try {
      const response = await paymentGateway.getPaymentsForOrder(cfConfig, orderId);
      const entities = response?.cfPaymentsEntities || [];
      if (entities.length > 0) {
        const latestPayment = entities[0];

        // Update payment details
        payment.cashfreePaymentId = latestPayment?.cfPaymentId;
        payment.cashfreePaymentStatus = latestPayment?.paymentStatus;
        // payment method structure may vary; store as string if present
        payment.cashfreePaymentMethod = latestPayment?.paymentMethod || undefined;

        if (latestPayment?.paymentStatus === 'SUCCESS') {
          payment.status = 'Completed';
          payment.paymentDate = new Date();
          payment.transactionId = latestPayment?.cfPaymentId;
        } else if (latestPayment?.paymentStatus === 'FAILED') {
          payment.status = 'Failed';
        }

        await payment.save();
      }
    } catch (cashfreeError) {
      console.error('Cashfree verification error:', cashfreeError);
    }
    
    res.json(payment);
  } catch (err) {
    console.error('Payment verification error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Webhook endpoint for Cashfree notifications
router.post("/webhook", async (req, res) => {
  try {
    const { type, data } = req.body;
    
    if (type === 'PAYMENT_SUCCESS_WEBHOOK') {
      const { order } = data;
      const orderId = order.order_id;
      
      // Find and update payment in database
      const payment = await Payment.findOne({ cashfreeOrderId: orderId });
      
      if (payment) {
        payment.status = 'Completed';
        payment.paymentDate = new Date();
        payment.cashfreePaymentStatus = 'SUCCESS';
        payment.transactionId = order.cf_payment_id;
        
        await payment.save();
        
        console.log(`Payment completed for order: ${orderId}`);
      }
    } else if (type === 'PAYMENT_FAILED_WEBHOOK') {
      const { order } = data;
      const orderId = order.order_id;
      
      // Find and update payment in database
      const payment = await Payment.findOne({ cashfreeOrderId: orderId });
      
      if (payment) {
        payment.status = 'Failed';
        payment.cashfreePaymentStatus = 'FAILED';
        
        await payment.save();
        
        console.log(`Payment failed for order: ${orderId}`);
      }
    }
    
    res.status(200).json({ message: 'Webhook received' });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
