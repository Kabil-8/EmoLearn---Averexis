/**
 * Emotion Detection Controller
 * Forwards images to ML service and logs results
 */

const axios = require('axios');
const EmotionLog = require('../models/EmotionLog');
const LearningSession = require('../models/LearningSession');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { emitEmotionUpdate, emitContentAdaptation } = require('../config/socket');
const adaptiveEngine = require('../services/adaptiveEngine');
const logger = require('../config/logger');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * @desc    Detect emotion from image
 * @route   POST /api/emotion/detect
 * @access  Private
 */
const detectEmotion = asyncHandler(async (req, res) => {
  const { image, sessionId } = req.body;
  const userId = req.user._id;

  // ─── Call ML Service ──────────────────────────────────────────────────────
  let mlResult;
  try {
    const response = await axios.post(
      `${ML_SERVICE_URL}/predict`,
      { image },
      { timeout: 10000, headers: { 'Content-Type': 'application/json' } }
    );
    mlResult = response.data;
  } catch (err) {
    logger.warn(`ML service unavailable: ${err.message}. Using fallback.`);
    // Fallback: return neutral emotion if ML service is down
    mlResult = {
      emotion: 'neutral',
      confidence: 0.5,
      probabilities: { neutral: 0.5, happy: 0.1, focused: 0.2, confused: 0.1, bored: 0.1 },
    };
  }

  const { emotion, confidence, probabilities } = mlResult;

  // ─── Get Adaptation ───────────────────────────────────────────────────────
  let currentSession = null;
  if (sessionId) {
    currentSession = await LearningSession.findOne({ _id: sessionId, userId });
  }

  const adaptation = adaptiveEngine.getAdaptation(emotion, currentSession);

  // ─── Log to Database ──────────────────────────────────────────────────────
  const emotionLog = await EmotionLog.create({
    userId,
    sessionId: sessionId || null,
    emotion,
    confidence,
    probabilities: probabilities || {},
    adaptationTriggered: adaptation.action,
  });

  // ─── Update Session ───────────────────────────────────────────────────────
  if (currentSession) {
    currentSession.updateEmotionSummary(emotion);
    currentSession.adaptationCount += adaptation.action !== 'none' ? 1 : 0;
    await currentSession.save();
  }

  // ─── Real-time Socket Emissions ───────────────────────────────────────────
  const socketPayload = {
    emotion,
    confidence,
    probabilities,
    timestamp: new Date().toISOString(),
    logId: emotionLog._id,
  };
  emitEmotionUpdate(userId.toString(), socketPayload);

  if (adaptation.action !== 'none') {
    emitContentAdaptation(userId.toString(), {
      action: adaptation.action,
      content: adaptation.content,
      emotion,
      message: adaptation.message,
    });
  }

  res.json({
    success: true,
    data: {
      emotion,
      confidence,
      probabilities,
      adaptation,
      logId: emotionLog._id,
    },
  });
});

/**
 * @desc    Get emotion history for current user
 * @route   GET /api/emotion/history
 * @access  Private
 */
const getEmotionHistory = asyncHandler(async (req, res) => {
  const { limit = 50, sessionId } = req.query;
  const userId = req.user._id;

  const query = { userId };
  if (sessionId) query.sessionId = sessionId;

  const logs = await EmotionLog.find(query)
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .select('-imageSnapshot');

  res.json({ success: true, data: { logs, count: logs.length } });
});

/**
 * @desc    Get emotion statistics for current user
 * @route   GET /api/emotion/stats
 * @access  Private
 */
const getEmotionStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { days = 7 } = req.query;

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));

  const distribution = await EmotionLog.getEmotionDistribution(userId, startDate, new Date());

  // Total detections
  const total = distribution.reduce((sum, d) => sum + d.count, 0);

  // Timeline data (hourly buckets for charts)
  const timeline = await EmotionLog.aggregate([
    {
      $match: {
        userId: userId,
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          emotion: '$emotion',
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.date': 1 } },
  ]);

  res.json({
    success: true,
    data: { distribution, total, timeline, period: `${days} days` },
  });
});

module.exports = { detectEmotion, getEmotionHistory, getEmotionStats };
