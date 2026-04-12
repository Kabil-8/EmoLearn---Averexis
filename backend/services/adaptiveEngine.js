/**
 * Adaptive Learning Engine
 * Maps detected emotions to content adaptations
 */

// Content library for each adaptation type
const CONTENT_LIBRARY = {
  interactive: [
    { id: 'quiz_001', type: 'quiz', title: 'Quick Knowledge Check', description: 'Test what you know with fun questions!' },
    { id: 'game_001', type: 'game', title: 'Learning Game', description: 'Gamified exercise to re-engage.' },
    { id: 'puzzle_001', type: 'puzzle', title: 'Concept Puzzle', description: 'Solve the puzzle to unlock the next topic.' },
  ],
  simplified: [
    { id: 'simple_001', type: 'simplified', title: 'Simplified Explanation', description: 'Breaking this down into smaller steps.' },
    { id: 'analogy_001', type: 'analogy', title: 'Real-World Analogy', description: 'Connecting concepts to everyday examples.' },
    { id: 'visual_001', type: 'visual', title: 'Visual Summary', description: 'Understanding through diagrams and visuals.' },
  ],
  advanced: [
    { id: 'adv_001', type: 'advanced', title: 'Advanced Challenge', description: 'Taking it to the next level!' },
    { id: 'deep_001', type: 'deepdive', title: 'Deep Dive', description: 'Exploring complex concepts in depth.' },
    { id: 'project_001', type: 'project', title: 'Mini Project', description: 'Apply what you know in a real project.' },
  ],
  standard: [
    { id: 'std_001', type: 'lesson', title: 'Continue Learning', description: 'Keep up the great work!' },
  ],
};

/**
 * Determine adaptation based on detected emotion and session context
 * @param {string} emotion - Detected emotion
 * @param {object|null} session - Current learning session (optional)
 * @returns {object} Adaptation action and content recommendation
 */
const getAdaptation = (emotion, session = null) => {
  const currentLevel = session?.difficultyLevel || 'beginner';

  switch (emotion) {
    case 'bored': {
      // Bored → switch to interactive content to re-engage
      const content = randomFrom(CONTENT_LIBRARY.interactive);
      return {
        action: 'interactive_content',
        content,
        message: "You seem bored — let's try something more engaging! 🎮",
        newDifficulty: currentLevel,
      };
    }

    case 'confused': {
      // Confused → simplify the content
      const content = randomFrom(CONTENT_LIBRARY.simplified);
      return {
        action: 'simplify',
        content,
        message: "Let me explain this differently — step by step 💡",
        newDifficulty: decreaseDifficulty(currentLevel),
      };
    }

    case 'focused': {
      // Focused → increase difficulty to challenge
      const content = randomFrom(CONTENT_LIBRARY.advanced);
      return {
        action: 'increase_difficulty',
        content,
        message: "You're in the zone! Time for a bigger challenge 🚀",
        newDifficulty: increaseDifficulty(currentLevel),
      };
    }

    case 'happy': {
      // Happy → continue with current content
      const content = randomFrom(CONTENT_LIBRARY.standard);
      return {
        action: 'continue',
        content,
        message: "Love the energy! Keep it up 😊",
        newDifficulty: currentLevel,
      };
    }

    case 'sad': {
      // Sad → switch to encouraging, lighter content
      const content = randomFrom(CONTENT_LIBRARY.simplified);
      return {
        action: 'decrease_difficulty',
        content,
        message: "Take it easy — let's try something lighter 💙",
        newDifficulty: decreaseDifficulty(currentLevel),
      };
    }

    case 'angry': {
      // Angry → break suggestion + lighter content
      return {
        action: 'decrease_difficulty',
        content: { id: 'break_001', type: 'break', title: 'Take a Short Break', description: 'A 2-minute break can help you refocus.' },
        message: "Let's take a quick breather before continuing 🧘",
        newDifficulty: currentLevel,
      };
    }

    default: {
      // neutral, surprised → no change
      return {
        action: 'none',
        content: null,
        message: null,
        newDifficulty: currentLevel,
      };
    }
  }
};

/**
 * Calculate engagement score from emotion sequence
 */
const calculateEngagementScore = (emotionHistory) => {
  if (!emotionHistory || emotionHistory.length === 0) return 50;

  const weights = { focused: 1.0, happy: 0.8, neutral: 0.4, confused: 0.2, bored: -0.5, sad: -0.3, angry: -0.7 };
  const total = emotionHistory.length;
  const weightedSum = emotionHistory.reduce((sum, e) => sum + (weights[e.emotion] || 0), 0);
  const normalized = (weightedSum / total + 0.7) / 1.4; // normalize to 0-1
  return Math.round(Math.max(0, Math.min(100, normalized * 100)));
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const increaseDifficulty = (level) => {
  const map = { beginner: 'intermediate', intermediate: 'advanced', advanced: 'advanced' };
  return map[level] || level;
};

const decreaseDifficulty = (level) => {
  const map = { advanced: 'intermediate', intermediate: 'beginner', beginner: 'beginner' };
  return map[level] || level;
};

module.exports = { getAdaptation, calculateEngagementScore };
