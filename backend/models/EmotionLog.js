/**
 * EmotionLog Model - Records each emotion detection event
 */

const mongoose = require('mongoose');

const emotionLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LearningSession',
      default: null,
    },
    emotion: {
      type: String,
      enum: ['happy', 'sad', 'bored', 'confused', 'focused', 'angry', 'surprised', 'neutral'],
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      required: true,
    },
    // All emotion probabilities from the model
    probabilities: {
      happy: { type: Number, default: 0 },
      sad: { type: Number, default: 0 },
      bored: { type: Number, default: 0 },
      confused: { type: Number, default: 0 },
      focused: { type: Number, default: 0 },
      angry: { type: Number, default: 0 },
      surprised: { type: Number, default: 0 },
      neutral: { type: Number, default: 0 },
    },
    // Content adaptation triggered by this emotion
    adaptationTriggered: {
      type: String,
      enum: ['increase_difficulty', 'decrease_difficulty', 'interactive_content', 'simplify', 'continue', 'none'],
      default: 'none',
    },
    contentId: {
      type: String,
      default: null,
    },
    imageSnapshot: {
      type: String, // base64 thumbnail (optional, for debugging)
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
emotionLogSchema.index({ userId: 1, createdAt: -1 });
emotionLogSchema.index({ sessionId: 1 });
emotionLogSchema.index({ emotion: 1, createdAt: -1 });

// ─── Static Methods ───────────────────────────────────────────────────────────

/** Get emotion distribution for a user within a time range */
emotionLogSchema.statics.getEmotionDistribution = async function (userId, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: '$emotion',
        count: { $sum: 1 },
        avgConfidence: { $avg: '$confidence' },
      },
    },
    { $sort: { count: -1 } },
  ]);
};

/** Get recent emotions for a user */
emotionLogSchema.statics.getRecentEmotions = async function (userId, limit = 20) {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-imageSnapshot');
};

const EmotionLog = mongoose.model('EmotionLog', emotionLogSchema);
module.exports = EmotionLog;
