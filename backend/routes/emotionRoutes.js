const express = require('express');
const router = express.Router();
const { detectEmotion, getEmotionHistory, getEmotionStats } = require('../controllers/emotionController');
const { protect } = require('../middleware/authMiddleware');
const { emotionValidation } = require('../middleware/validationMiddleware');
const rateLimit = require('express-rate-limit');

// Stricter rate limit for emotion detection (ML calls are expensive)
const emotionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: { success: false, message: 'Too many emotion detections, slow down.' },
});

router.post('/detect', protect, emotionLimiter, emotionValidation, detectEmotion);
router.get('/history', protect, getEmotionHistory);
router.get('/stats', protect, getEmotionStats);

module.exports = router;
