const mongoose = require("mongoose");

const tournamentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  date: {
    type: Date,
    required: true
  },
  time: String,
  location: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    default: 0
  },
  maxParticipants: {
    type: Number,
    required: true,
    default: 20
  },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  status: {
    type: String,
    enum: ['upcoming', 'active', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  rules: [String],
  prizePool: {
    type: Number,
    default: 0
  },
  organizer: String
}, {
  timestamps: true
});

module.exports = mongoose.model("Tournament", tournamentSchema);
