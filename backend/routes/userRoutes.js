const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');
const User = require('../models/User');

// GET /api/users/profile
router.get('/profile', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: { user } });
}));

// PUT /api/users/profile
router.put('/profile', protect, asyncHandler(async (req, res) => {
  const { name, preferredSubjects, learningLevel } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, preferredSubjects, learningLevel },
    { new: true, runValidators: true }
  );
  res.json({ success: true, data: { user } });
}));

module.exports = router;
