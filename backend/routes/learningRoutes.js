const express = require('express');
const router = express.Router();
const {
  startSession, getActiveSession, endSession,
  getSessionHistory, getSession, getLearningStats
} = require('../controllers/learningController');
const { protect } = require('../middleware/authMiddleware');
const { sessionValidation } = require('../middleware/validationMiddleware');

router.post('/sessions', protect, sessionValidation, startSession);
router.get('/sessions/active', protect, getActiveSession);
router.get('/sessions', protect, getSessionHistory);
router.get('/sessions/:id', protect, getSession);
router.put('/sessions/:id/end', protect, endSession);
router.get('/stats', protect, getLearningStats);

module.exports = router;
