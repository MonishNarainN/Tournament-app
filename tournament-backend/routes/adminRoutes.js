const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tournament = require('../models/Tournament');
const Payment = require('../models/Payment');
const { protect, admin } = require('../middleware/auth');

// Admin login - returns JWT
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch || user.role !== 'admin') return res.status(401).json({ message: 'Invalid credentials or not admin' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/stats  (protected, admin only)
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    const tournamentsCount = await Tournament.countDocuments();
    const paymentsCount = await Payment.countDocuments();
    const revenueAgg = await Payment.aggregate([
      {
        $match: {
          $expr: {
            $in: [
              { $toLower: { $ifNull: ['$status', ''] } },
              ['completed', 'paid']
            ]
          }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const revenue = revenueAgg.length ? revenueAgg[0].total : 0;

    res.json({ usersCount, tournamentsCount, paymentsCount, revenue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
