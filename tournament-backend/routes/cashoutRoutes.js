const express = require("express");
const Cashout = require("../models/Cashout");
const User = require("../models/User");
const { protect, admin } = require("../middleware/auth");
const { cfConfig, paymentGateway } = require("../config/cashfree");
const { CFAccountTransferRequest, CFBeneficiary } = require("cashfree-pg-sdk-nodejs");
const router = express.Router();

// Create Cashout Request
router.post("/", protect, async (req, res) => {
  try {
    const { amount, beneficiaryName, accountNumber, ifscCode, bankName } = req.body;

    // Validate minimum amount
    if (amount < 100) {
      return res.status(400).json({ message: 'Minimum cashout amount is ₹100' });
    }

    // Check user's available balance (this would come from user's wallet/earnings)
    const user = await User.findById(req.user._id);
    const availableBalance = user.totalSpent || 0; // This should be user's actual balance

    if (amount > availableBalance) {
      return res.status(400).json({ message: 'Insufficient balance for cashout' });
    }

    // Check if user already has a pending cashout
    const existingCashout = await Cashout.findOne({
      user: req.user._id,
      status: { $in: ['Pending', 'Processing'] }
    });

    if (existingCashout) {
      return res.status(400).json({ message: 'You already have a pending cashout request' });
    }


    const beneficiary = new CFBeneficiary();
    beneficiary.beneficiaryId = `BEN_${req.user._id}_${Date.now()}`;
    beneficiary.beneficiaryName = beneficiaryName;
    beneficiary.beneficiaryAccountNumber = accountNumber;
    beneficiary.beneficiaryIfsc = ifscCode;
    beneficiary.beneficiaryBankName = bankName;

    // Create transfer request
    const transferRequest = new CFAccountTransferRequest();
    transferRequest.transferId = `TRF_${req.user._id}_${Date.now()}`;
    transferRequest.transferAmount = amount;
    transferRequest.transferCurrency = "INR";
    transferRequest.beneficiaryDetails = beneficiary;

    // Create cashout record first
    const cashout = new Cashout({
      user: req.user._id,
      amount,
      status: "Pending",
      beneficiaryId: beneficiary.beneficiaryId,
      beneficiaryName,
      accountNumber,
      ifscCode,
      bankName,
      cashfreeTransferId: transferRequest.transferId
    });

    await cashout.save();

    try {
      // Initiate transfer with Cashfree
      const transferResp = await paymentGateway.transferCreate(cfConfig, transferRequest);

      if (transferResp?.cfTransfer) {
        cashout.status = "Processing";
        cashout.cashfreeTransferId = transferResp.cfTransfer.transferId;
        cashout.cashfreeTransferStatus = transferResp.cfTransfer.transferStatus;
        await cashout.save();

        res.json({
          message: 'Cashout request submitted successfully',
          cashoutId: cashout._id,
          transferId: transferResp.cfTransfer.transferId,
          status: 'Processing'
        });
      } else {
        throw new Error('Invalid response from Cashfree');
      }
    } catch (transferError) {
      console.error('Cashfree transfer error:', transferError);
      cashout.status = "Failed";
      cashout.failureReason = transferError.message;
      await cashout.save();

      res.status(400).json({ message: 'Failed to process cashout request', error: transferError.message });
    }

  } catch (err) {
    console.error('Cashout creation error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get User's Cashout Requests
router.get("/user", protect, async (req, res) => {
  try {
    const cashouts = await Cashout.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json(cashouts);
  } catch (err) {
    console.error('Error fetching user cashouts:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get All Cashout Requests (admin only)
router.get("/", protect, admin, async (req, res) => {
  try {
    const cashouts = await Cashout.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(cashouts);
  } catch (err) {
    console.error('Error fetching cashouts:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get Cashout by ID
router.get("/:id", protect, async (req, res) => {
  try {
    const cashout = await Cashout.findById(req.params.id)
      .populate("user", "name email");

    if (!cashout) {
      return res.status(404).json({ message: 'Cashout request not found' });
    }

    // Check if user owns this cashout or is admin
    if (cashout.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(cashout);
  } catch (err) {
    console.error('Error fetching cashout:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update Cashout Status (admin only)
router.put("/:id/status", protect, admin, async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const cashout = await Cashout.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminNotes,
        processedDate: status === 'Completed' || status === 'Failed' ? new Date() : null
      },
      { new: true }
    ).populate("user", "name email");

    if (!cashout) {
      return res.status(404).json({ message: 'Cashout request not found' });
    }

    res.json(cashout);
  } catch (err) {
    console.error('Error updating cashout status:', err);
    res.status(400).json({ error: err.message });
  }
});

// Cancel Cashout Request (user can cancel if pending)
router.put("/:id/cancel", protect, async (req, res) => {
  try {
    const cashout = await Cashout.findOne({
      _id: req.params.id,
      user: req.user._id,
      status: 'Pending'
    });

    if (!cashout) {
      return res.status(404).json({ message: 'Cashout request not found or cannot be cancelled' });
    }

    cashout.status = 'Cancelled';
    await cashout.save();

    res.json({ message: 'Cashout request cancelled successfully' });
  } catch (err) {
    console.error('Error cancelling cashout:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
