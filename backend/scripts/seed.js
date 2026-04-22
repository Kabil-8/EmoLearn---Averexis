/**
 * Database Seeder
 * Creates demo users and sample data for development
 * Run: node scripts/seed.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Ensure we are in the backend root for model loading and other relative paths
process.chdir(path.join(__dirname, '..'));
const User = require('../models/User');
const EmotionLog = require('../models/EmotionLog');
const LearningSession = require('../models/LearningSession');

const EMOTIONS = ['happy', 'focused', 'confused', 'bored', 'neutral', 'sad'];
const SUBJECTS = ['Mathematics', 'Physics', 'Programming', 'History', 'Chemistry'];

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max) => Math.random() * (max - min) + min;

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/emotion_learning');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({ email: { $in: ['student@demo.com', 'admin@demo.com'] } }),
      EmotionLog.deleteMany({}),
      LearningSession.deleteMany({}),
    ]);
    console.log('🧹 Cleared existing demo data');

    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@demo.com',
      password: 'password123',
      role: 'admin',
      isActive: true,
      learningLevel: 'advanced',
    });
    console.log(`👤 Created admin: ${admin.email}`);

    // Create student
    const student = await User.create({
      name: 'Alex Johnson',
      email: 'student@demo.com',
      password: 'password123',
      role: 'student',
      isActive: true,
      learningLevel: 'intermediate',
      preferredSubjects: ['Mathematics', 'Programming'],
      totalSessions: 0,
    });
    console.log(`👤 Created student: ${student.email}`);

    // Create sample sessions + emotion logs for the past 14 days
    let totalSessions = 0;
    let totalLearningTime = 0;

    for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
      const sessionsToday = randInt(0, 3);
      for (let s = 0; s < sessionsToday; s++) {
        const date = new Date();
        date.setDate(date.getDate() - dayOffset);
        date.setHours(randInt(8, 22), randInt(0, 59));

        const subject = rand(SUBJECTS);
        const difficultyLevel = rand(['beginner', 'intermediate', 'advanced']);
        const duration = randInt(10, 45);

        const session = await LearningSession.create({
          userId: student._id,
          subject,
          topic: `Topic ${randInt(1, 10)}`,
          difficultyLevel,
          status: 'completed',
          startTime: date,
          endTime: new Date(date.getTime() + duration * 60000),
          duration,
          engagementScore: randInt(40, 95),
          completionPercentage: randInt(60, 100),
          adaptationCount: randInt(0, 5),
          emotionSummary: {
            dominant: rand(EMOTIONS),
            happy: randInt(0, 5),
            focused: randInt(2, 8),
            confused: randInt(0, 4),
            bored: randInt(0, 3),
            sad: randInt(0, 2),
            neutral: randInt(1, 6),
          },
          createdAt: date,
          updatedAt: date,
        });

        totalSessions++;
        totalLearningTime += duration;

        // Create emotion logs for this session (every ~30 seconds simulated)
        const logsPerSession = Math.floor(duration * 2);
        for (let l = 0; l < logsPerSession; l++) {
          const logTime = new Date(date.getTime() + l * 30000);
          const emotion = rand(EMOTIONS);
          const confidence = randFloat(0.55, 0.98);

          const probs = {};
          EMOTIONS.forEach((e) => { probs[e] = randFloat(0.01, 0.2); });
          probs[emotion] += randFloat(0.4, 0.6);
          const total = Object.values(probs).reduce((a, b) => a + b, 0);
          Object.keys(probs).forEach((k) => { probs[k] = probs[k] / total; });

          await EmotionLog.create({
            userId: student._id,
            sessionId: session._id,
            emotion,
            confidence,
            probabilities: probs,
            adaptationTriggered: rand(['none', 'none', 'none', 'simplify', 'interactive_content', 'increase_difficulty']),
            createdAt: logTime,
            updatedAt: logTime,
          });
        }
      }
    }

    // Update student stats
    await User.findByIdAndUpdate(student._id, {
      totalSessions,
      totalLearningTime,
    });

    console.log(`📚 Created ${totalSessions} sessions with emotion logs`);
    console.log('\n✅ Seed complete!');
    console.log('─────────────────────────────────');
    console.log('Demo credentials:');
    console.log('  Student: student@demo.com / password123');
    console.log('  Admin:   admin@demo.com   / password123');
    console.log('─────────────────────────────────');

  } catch (err) {
    console.error('❌ Seed failed:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
