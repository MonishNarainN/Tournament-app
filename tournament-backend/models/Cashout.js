const mongoose = require('mongoose');

const cashoutSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Completed', 'Failed', 'Cancelled'],
    default: 'Pending'
  },
  cashfreeTransferId: {
    type: String,
    default: null
  },
  cashfreeTransferStatus: {
    type: String,
    default: null
  },
  beneficiaryId: {
    type: String,
    required: true
  },
  beneficiaryName: {
    type: String,
    required: true
  },
  accountNumber: {
    type: String,
    required: true
  },
  ifscCode: {
    type: String,
    required: true
  },
  bankName: {
    type: String,
    required: true
  },
  requestDate: {
    type: Date,
    default: Date.now
  },
  processedDate: {
    type: Date,
    default: null
  },
  failureReason: {
    type: String,
    default: null
  },
  adminNotes: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for faster queries
cashoutSchema.index({ user: 1, status: 1 });
cashoutSchema.index({ status: 1, requestDate: -1 });

module.exports = mongoose.model('Cashout', cashoutSchema);
