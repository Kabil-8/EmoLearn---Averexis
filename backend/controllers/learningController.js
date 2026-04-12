/**
 * Learning Sessions Controller
 */

const LearningSession = require('../models/LearningSession');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorMiddleware');

/**
 * @desc    Start a new learning session
 * @route   POST /api/learning/sessions
 * @access  Private
 */
const startSession = asyncHandler(async (req, res) => {
  const { subject, topic, difficultyLevel } = req.body;
  const userId = req.user._id;

  // End any active sessions for this user
  await LearningSession.updateMany(
    { userId, status: 'active' },
    { $set: { status: 'abandoned', endTime: new Date() } }
  );

  const session = await LearningSession.create({
    userId,
    subject,
    topic,
    difficultyLevel: difficultyLevel || req.user.learningLevel,
  });

  res.status(201).json({ success: true, data: { session } });
});

/**
 * @desc    Get active session for current user
 * @route   GET /api/learning/sessions/active
 * @access  Private
 */
const getActiveSession = asyncHandler(async (req, res) => {
  const session = await LearningSession.findOne({
    userId: req.user._id,
    status: 'active',
  }).sort({ createdAt: -1 });

  res.json({ success: true, data: { session } });
});

/**
 * @desc    End a learning session
 * @route   PUT /api/learning/sessions/:id/end
 * @access  Private
 */
const endSession = asyncHandler(async (req, res) => {
  const { completionPercentage = 100 } = req.body;
  const session = await LearningSession.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!session) {
    res.status(404);
    throw new Error('Session not found');
  }

  session.endSession(completionPercentage);
  session.calculateEngagement();
  await session.save();

  // Update user stats
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { totalSessions: 1, totalLearningTime: session.duration },
  });

  res.json({ success: true, data: { session } });
});

/**
 * @desc    Get session history for current user
 * @route   GET /api/learning/sessions
 * @access  Private
 */
const getSessionHistory = asyncHandler(async (req, res) => {
  const { limit = 20, page = 1 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [sessions, total] = await Promise.all([
    LearningSession.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    LearningSession.countDocuments({ userId: req.user._id }),
  ]);

  res.json({
    success: true,
    data: {
      sessions,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    },
  });
});

/**
 * @desc    Get a specific session with details
 * @route   GET /api/learning/sessions/:id
 * @access  Private
 */
const getSession = asyncHandler(async (req, res) => {
  const session = await LearningSession.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!session) {
    res.status(404);
    throw new Error('Session not found');
  }

  res.json({ success: true, data: { session } });
});

/**
 * @desc    Get learning statistics for current user
 * @route   GET /api/learning/stats
 * @access  Private
 */
const getLearningStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [totalSessions, avgEngagement, subjectBreakdown, recentSessions] = await Promise.all([
    LearningSession.countDocuments({ userId }),
    LearningSession.aggregate([
      { $match: { userId, status: 'completed' } },
      { $group: { _id: null, avg: { $avg: '$engagementScore' } } },
    ]),
    LearningSession.aggregate([
      { $match: { userId } },
      { $group: { _id: '$subject', count: { $sum: 1 }, totalTime: { $sum: '$duration' } } },
      { $sort: { count: -1 } },
    ]),
    LearningSession.find({ userId }).sort({ createdAt: -1 }).limit(5),
  ]);

  res.json({
    success: true,
    data: {
      totalSessions,
      avgEngagement: avgEngagement[0]?.avg?.toFixed(1) || 0,
      subjectBreakdown,
      recentSessions,
    },
  });
});

module.exports = { startSession, getActiveSession, endSession, getSessionHistory, getSession, getLearningStats };
