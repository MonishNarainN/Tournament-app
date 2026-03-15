const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User",
    required: true
  },
  tournament: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Tournament",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: { 
    type: String, 
    enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
    default: "Pending" 
  },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Card', 'Wallet', 'Net Banking'],
    default: 'UPI'
  },
  transactionId: String,
  paymentDate: Date,
  cashfreeOrderId: String,
  cashfreePaymentId: String,
  cashfreePaymentStatus: String,
  cashfreePaymentMethod: String,
  cashfreePaymentUrl: String
}, {
  timestamps: true
});

module.exports = mongoose.model("Payment", paymentSchema);
