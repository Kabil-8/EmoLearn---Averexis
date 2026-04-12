import { getEmotionConfig } from '@/utils/emotions'

interface EmotionBadgeProps {
  emotion: string
  confidence?: number
  size?: 'sm' | 'md' | 'lg'
  showEmoji?: boolean
}

export default function EmotionBadge({ emotion, confidence, size = 'md', showEmoji = true }: EmotionBadgeProps) {
  const cfg = getEmotionConfig(emotion)
  const sizeClasses = { sm: 'text-xs px-2 py-0.5', md: 'text-xs px-3 py-1', lg: 'text-sm px-4 py-1.5' }

  return (
    <span className={`emotion-badge ${cfg.bgClass} ${sizeClasses[size]}`}>
      {showEmoji && <span>{cfg.emoji}</span>}
      <span>{cfg.label}</span>
      {confidence !== undefined && (
        <span className="opacity-60">· {Math.round(confidence * 100)}%</span>
      )}
    </span>
  )
}
