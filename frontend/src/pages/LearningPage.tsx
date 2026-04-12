import { useEffect, useState, FormEvent } from 'react'
import { learningApi } from '@/api'
import EmotionBadge from '@/components/common/EmotionBadge'
import { BookOpen, Play, Square, Loader2, ChevronRight, Trophy, Clock, Zap } from 'lucide-react'

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Literature', 'Programming', 'Economics']
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const

// Sample adaptive content per difficulty
const CONTENT_MAP: Record<string, { title: string; content: string; type: string }[]> = {
  beginner: [
    { type: 'lesson', title: 'Introduction to the Topic', content: 'Let\'s start with the fundamentals. We\'ll build up your understanding step by step with clear, simple explanations and real-world examples that make every concept click.' },
    { type: 'visual', title: 'Visual Concept Map', content: 'Here\'s a visual overview of the key ideas in this topic. Each node represents a core concept and the arrows show how they connect to each other.' },
  ],
  intermediate: [
    { type: 'lesson', title: 'Core Concepts Deep Dive', content: 'Now that you understand the basics, let\'s explore the underlying mechanisms. We\'ll examine the "why" behind each concept and how they interact in complex scenarios.' },
    { type: 'quiz', title: 'Knowledge Check', content: 'Test your understanding with these targeted questions. Each one is designed to surface any gaps in your understanding before we move forward.' },
  ],
  advanced: [
    { type: 'challenge', title: 'Advanced Problem Set', content: 'Challenge yourself with these complex, multi-step problems. Apply everything you\'ve learned to novel scenarios that require creative thinking and synthesis of multiple concepts.' },
    { type: 'project', title: 'Applied Mini-Project', content: 'Design and build a solution to this real-world problem using the concepts from this topic. Document your approach, reasoning, and any tradeoffs you made.' },
  ],
}

export default function LearningPage() {
  const [activeSession, setActiveSession] = useState<any>(null)
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)
  const [form, setForm] = useState({ subject: 'Mathematics', topic: '', difficultyLevel: 'beginner' as typeof DIFFICULTIES[number] })
  const [currentContentIdx, setCurrentContentIdx] = useState(0)

  useEffect(() => {
    const load = async () => {
      try {
        const [active, hist] = await Promise.all([
          learningApi.getActiveSession(),
          learningApi.getSessions({ limit: 5 }),
        ])
        setActiveSession(active.data.data.session)
        setSessions(hist.data.data.sessions)
      } catch { /* */ }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const handleStart = async (e: FormEvent) => {
    e.preventDefault()
    setStarting(true)
    try {
      const res = await learningApi.startSession(form)
      setActiveSession(res.data.data.session)
      setCurrentContentIdx(0)
    } catch { /* */ }
    finally { setStarting(false) }
  }

  const handleEnd = async () => {
    if (!activeSession) return
    try {
      await learningApi.endSession(activeSession._id, { completionPercentage: 100 })
      setActiveSession(null)
      const res = await learningApi.getSessions({ limit: 5 })
      setSessions(res.data.data.sessions)
    } catch { /* */ }
  }

  const currentContent = CONTENT_MAP[activeSession?.difficultyLevel ?? 'beginner'] ?? []
  const content = currentContent[currentContentIdx]

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-16 bg-surface-overlay rounded-2xl" />
      <div className="h-64 bg-surface-overlay rounded-2xl" />
    </div>
  )

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="section-title flex items-center gap-3">
          <BookOpen size={28} className="text-accent-green" />
          Learning Sessions
        </h1>
        <p className="section-subtitle">Adaptive content that adjusts to your emotional state</p>
      </div>

      {activeSession ? (
        // ── Active session UI ────────────────────────────────────────────
        <div className="space-y-6">
          {/* Session header */}
          <div className="glass-card border-accent-green/20">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent-green/10 flex items-center justify-center">
                  <Zap size={20} className="text-accent-green" />
                </div>
                <div>
                  <div className="font-display font-bold text-white">{activeSession.subject}</div>
                  <div className="text-xs text-white/40">{activeSession.topic || 'General'}</div>
                </div>
                <EmotionBadge emotion={activeSession.emotionSummary?.dominant ?? 'neutral'} />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono bg-accent-green/10 text-accent-green px-3 py-1 rounded-full capitalize">
                  {activeSession.difficultyLevel}
                </span>
                <button onClick={handleEnd} className="btn-secondary text-accent-red border-accent-red/30 hover:bg-accent-red/10 text-sm">
                  <Square size={14} /> End Session
                </button>
              </div>
            </div>
          </div>

          {/* Content card */}
          <div className="glass-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-mono bg-brand-500/10 text-brand-400 px-2 py-1 rounded mb-2 inline-block capitalize">
                  {content?.type}
                </span>
                <h2 className="font-display font-bold text-xl text-white">{content?.title}</h2>
              </div>
              <span className="text-xs text-white/30 font-mono">{currentContentIdx + 1}/{currentContent.length}</span>
            </div>

            <p className="text-white/70 font-body leading-relaxed text-base mb-6">{content?.content}</p>

            {/* Progress dots */}
            <div className="flex gap-2 mb-6">
              {currentContent.map((_, i) => (
                <button key={i} onClick={() => setCurrentContentIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === currentContentIdx ? 'w-8 bg-brand-500' : 'w-4 bg-surface-border hover:bg-white/20'}`} />
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setCurrentContentIdx(Math.min(currentContentIdx + 1, currentContent.length - 1))}
                disabled={currentContentIdx >= currentContent.length - 1}
                className="btn-primary disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next <ChevronRight size={16} />
              </button>
              {currentContentIdx === currentContent.length - 1 && (
                <button onClick={handleEnd} className="btn-secondary text-accent-green border-accent-green/30">
                  <Trophy size={16} /> Complete Session
                </button>
              )}
            </div>
          </div>

          {/* Tip */}
          <div className="glass rounded-xl p-4 border-brand-500/20 flex items-start gap-3">
            <Zap size={16} className="text-brand-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-white/60 font-body">
              Head to the <strong className="text-white">Emotion Lab</strong> to enable real-time detection — the content difficulty will automatically adapt as your emotions change.
            </p>
          </div>
        </div>
      ) : (
        // ── Start session form ───────────────────────────────────────────
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 glass-card">
            <h2 className="font-display font-bold text-xl text-white mb-6">Start a Learning Session</h2>
            <form onSubmit={handleStart} className="space-y-5">
              <div>
                <label className="label">Subject</label>
                <div className="grid grid-cols-2 gap-2">
                  {SUBJECTS.map((s) => (
                    <button key={s} type="button"
                      onClick={() => setForm({ ...form, subject: s })}
                      className={`px-3 py-2.5 rounded-xl text-sm font-body text-left transition-all duration-200
                        ${form.subject === s
                          ? 'bg-brand-500/20 border border-brand-500/40 text-brand-300'
                          : 'bg-surface-base border border-surface-border text-white/50 hover:text-white hover:border-white/20'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Topic (optional)</label>
                <input type="text" className="input-field" placeholder="e.g. Quadratic equations, Newton's laws…"
                  value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
              </div>

              <div>
                <label className="label">Starting Difficulty</label>
                <div className="flex gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button key={d} type="button"
                      onClick={() => setForm({ ...form, difficultyLevel: d })}
                      className={`flex-1 px-3 py-2 rounded-xl text-sm font-display font-semibold capitalize transition-all duration-200
                        ${form.difficultyLevel === d
                          ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                          : 'bg-surface-base border border-surface-border text-white/40 hover:text-white'}`}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={starting} className="btn-primary w-full justify-center py-3">
                {starting ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
                {starting ? 'Starting…' : 'Begin Session'}
              </button>
            </form>
          </div>

          {/* Recent sessions */}
          <div className="lg:col-span-2 glass-card">
            <h3 className="font-display font-bold text-lg text-white mb-4">Recent Sessions</h3>
            {sessions.length > 0 ? (
              <div className="space-y-3">
                {sessions.map((s) => (
                  <div key={s._id} className="p-3 bg-surface-base rounded-xl border border-surface-border/40">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-body font-medium text-sm text-white">{s.subject}</span>
                      <EmotionBadge emotion={s.emotionSummary?.dominant ?? 'neutral'} size="sm" showEmoji={false} />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-white/40">
                      <span className="flex items-center gap-1"><Clock size={11} />{s.duration}m</span>
                      <span className="capitalize">{s.difficultyLevel}</span>
                      <span className={s.status === 'completed' ? 'text-accent-green' : 'text-white/30'}>{s.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-white/30 text-sm font-body">No sessions yet</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
