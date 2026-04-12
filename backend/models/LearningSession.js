/**
 * LearningSession Model - Tracks each learning session
 */

const mongoose = require('mongoose');

const contentItemSchema = new mongoose.Schema({
  contentId: String,
  type: {
    type: String,
    enum: ['lesson', 'quiz', 'interactive', 'video', 'simplified', 'advanced'],
  },
  title: String,
  triggeredByEmotion: String,
  startedAt: { type: Date, default: Date.now },
  completedAt: Date,
  score: Number, // quiz score if applicable
});

const learningSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    topic: {
      type: String,
      trim: true,
    },
    difficultyLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'abandoned'],
      default: 'active',
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: Date,
    duration: {
      type: Number, // in minutes
      default: 0,
    },
    // Content consumed during this session
    contentHistory: [contentItemSchema],
    // Emotion summary for this session
    emotionSummary: {
      dominant: { type: String, default: 'neutral' },
      happy: { type: Number, default: 0 },
      sad: { type: Number, default: 0 },
      bored: { type: Number, default: 0 },
      confused: { type: Number, default: 0 },
      focused: { type: Number, default: 0 },
      neutral: { type: Number, default: 0 },
    },
    // Engagement score 0-100
    engagementScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    // Number of difficulty adaptations made
    adaptationCount: {
      type: Number,
      default: 0,
    },
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    notes: String,
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
learningSessionSchema.index({ userId: 1, createdAt: -1 });
learningSessionSchema.index({ status: 1 });

// ─── Methods ──────────────────────────────────────────────────────────────────

/** End the session and calculate duration */
learningSessionSchema.methods.endSession = function (completionPct = 100) {
  this.status = completionPct >= 100 ? 'completed' : 'abandoned';
  this.endTime = new Date();
  this.duration = Math.round((this.endTime - this.startTime) / 60000); // minutes
  this.completionPercentage = completionPct;
};

/** Update emotion summary */
learningSessionSchema.methods.updateEmotionSummary = function (emotion) {
  if (this.emotionSummary[emotion] !== undefined) {
    this.emotionSummary[emotion] += 1;
  }
  // Recalculate dominant emotion
  const emotions = ['happy', 'sad', 'bored', 'confused', 'focused', 'neutral'];
  let maxCount = 0;
  let dominant = 'neutral';
  emotions.forEach((e) => {
    if ((this.emotionSummary[e] || 0) > maxCount) {
      maxCount = this.emotionSummary[e];
      dominant = e;
    }
  });
  this.emotionSummary.dominant = dominant;
};

/** Calculate engagement score based on emotion distribution */
learningSessionSchema.methods.calculateEngagement = function () {
  const { happy, focused, confused, bored, sad } = this.emotionSummary;
  const total = (happy || 0) + (focused || 0) + (confused || 0) + (bored || 0) + (sad || 0);
  if (total === 0) return 0;

  // Engagement weights: focused=1.0, happy=0.8, confused=0.4, bored=-0.2, sad=-0.4
  const score =
    ((focused || 0) * 1.0 + (happy || 0) * 0.8 + (confused || 0) * 0.4 +
     (bored || 0) * -0.2 + (sad || 0) * -0.4) / total;

  this.engagementScore = Math.max(0, Math.min(100, Math.round((score + 0.4) * 100)));
  return this.engagementScore;
};

const LearningSession = mongoose.model('LearningSession', learningSessionSchema);
module.exports = LearningSession;
