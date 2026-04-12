/**
 * Admin Controller
 */

const User = require('../models/User');
const EmotionLog = require('../models/EmotionLog');
const LearningSession = require('../models/LearningSession');
const { asyncHandler } = require('../middleware/errorMiddleware');

/**
 * @desc    Get all users (paginated)
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {};
  if (role) query.role = role;
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: { users, pagination: { total, page: parseInt(page), limit: parseInt(limit) } },
  });
});

/**
 * @desc    Toggle user active status
 * @route   PATCH /api/admin/users/:id/toggle-active
 * @access  Admin
 */
const toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  if (user._id.equals(req.user._id)) { res.status(400); throw new Error('Cannot deactivate yourself'); }

  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, data: { user } });
});

/**
 * @desc    Platform analytics overview
 * @route   GET /api/admin/analytics
 * @access  Admin
 */
const getAnalytics = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));

  const [
    totalUsers,
    newUsers,
    totalSessions,
    activeSessions,
    emotionDistribution,
    dailyActivity,
    topSubjects,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', createdAt: { $gte: startDate } }),
    LearningSession.countDocuments(),
    LearningSession.countDocuments({ status: 'active' }),
    EmotionLog.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$emotion', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    EmotionLog.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          emotions: { $push: '$emotion' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    LearningSession.aggregate([
      { $group: { _id: '$subject', sessions: { $sum: 1 }, avgEngagement: { $avg: '$engagementScore' } } },
      { $sort: { sessions: -1 } },
      { $limit: 10 },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      overview: { totalUsers, newUsers, totalSessions, activeSessions },
      emotionDistribution,
      dailyActivity,
      topSubjects,
      period: `${days} days`,
    },
  });
});

/**
 * @desc    Get live emotion stream data
 * @route   GET /api/admin/live-emotions
 * @access  Admin
 */
const getLiveEmotions = asyncHandler(async (req, res) => {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

  const recentLogs = await EmotionLog.find({ createdAt: { $gte: fiveMinutesAgo } })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({ success: true, data: { logs: recentLogs } });
});

module.exports = { getAllUsers, toggleUserActive, getAnalytics, getLiveEmotions };
