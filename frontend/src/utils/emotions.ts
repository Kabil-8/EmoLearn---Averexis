export const EMOTION_CONFIG: Record<string, {
  label: string
  emoji: string
  color: string
  bgClass: string
  description: string
  tip: string
}> = {
  happy: {
    label: 'Happy',
    emoji: '😊',
    color: '#00ff88',
    bgClass: 'emotion-happy',
    description: 'Enjoying the content',
    tip: 'Great energy! Keep going.',
  },
  focused: {
    label: 'Focused',
    emoji: '🎯',
    color: '#4d7aff',
    bgClass: 'emotion-focused',
    description: 'Deeply engaged',
    tip: "You're in the zone — try a harder challenge!",
  },
  confused: {
    label: 'Confused',
    emoji: '🤔',
    color: '#ffb800',
    bgClass: 'emotion-confused',
    description: 'Needs clarification',
    tip: "Let's break this down step by step.",
  },
  bored: {
    label: 'Bored',
    emoji: '😑',
    color: '#6b7280',
    bgClass: 'emotion-bored',
    description: 'Disengaged',
    tip: 'Time for something interactive!',
  },
  sad: {
    label: 'Sad',
    emoji: '😔',
    color: '#60a5fa',
    bgClass: 'emotion-sad',
    description: 'Discouraged',
    tip: "Take it easy — you've got this.",
  },
  angry: {
    label: 'Frustrated',
    emoji: '😤',
    color: '#ff3d57',
    bgClass: 'emotion-angry',
    description: 'Frustrated',
    tip: 'A short break might help.',
  },
  surprised: {
    label: 'Surprised',
    emoji: '😮',
    color: '#a855f7',
    bgClass: 'emotion-surprised',
    description: 'Encountered something new',
    tip: 'Exploring new territory!',
  },
  neutral: {
    label: 'Neutral',
    emoji: '😐',
    color: '#9ca3af',
    bgClass: 'emotion-neutral',
    description: 'Steady state',
    tip: 'Continuing at current pace.',
  },
}

export const getEmotionConfig = (emotion: string) =>
  EMOTION_CONFIG[emotion] ?? EMOTION_CONFIG.neutral

export const ADAPTATION_LABELS: Record<string, string> = {
  increase_difficulty: '⬆ Increased Difficulty',
  decrease_difficulty: '⬇ Decreased Difficulty',
  interactive_content: '🎮 Interactive Content',
  simplify: '💡 Simplified',
  continue: '▶ Continue',
  none: '—',
}

export const formatConfidence = (c: number) => `${Math.round(c * 100)}%`
