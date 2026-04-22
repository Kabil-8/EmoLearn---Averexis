import { useEffect, useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { learningApi } from '@/api'
import EmotionBadge from '@/components/common/EmotionBadge'
import { BookOpen, Play, Square, Loader2, ChevronRight, Trophy, Clock, Zap, Brain } from 'lucide-react'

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
    <div className="space-y-10 animate-fade-in pb-10">
      <div className="relative z-10">
        <h1 className="font-display font-bold text-4xl text-white tracking-tight flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent-green/10 flex items-center justify-center border border-accent-green/20 shadow-[0_0_20px_rgba(0,255,136,0.1)]">
            <BookOpen size={24} className="text-accent-green" />
          </div>
          Learning Sessions
        </h1>
        <p className="text-white/30 text-lg font-body mt-3">Neural-adaptive content that synchronizes with your emotional state</p>
      </div>

      {activeSession ? (
        // ── Active session UI ────────────────────────────────────────────
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="glass-card border-white/5 !p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5">
                <Zap size={120} className="text-white" />
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-10 pb-8 border-b border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-brand-500/10 flex items-center justify-center border border-brand-500/20 group-hover:scale-110 transition-transform">
                      <Zap size={24} className="text-brand-400" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-2xl text-white tracking-tight">{content?.title}</h2>
                      <p className="text-[10px] font-display font-bold text-white/30 uppercase tracking-[0.2em] mt-1">Difficulty_Protocol: {activeSession.difficultyLevel}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <div className="text-[9px] font-display font-bold text-white/20 uppercase tracking-widest mb-1">State_Analysis</div>
                      <EmotionBadge emotion={activeSession.emotionSummary?.dominant ?? 'neutral'} size="sm" />
                    </div>
                  </div>
                </div>

                <div className="prose prose-invert max-w-none">
                  <p className="text-white/60 font-body leading-relaxed text-lg mb-10">
                    {content?.content}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-12 pt-8 border-t border-white/5">
                  <div className="flex gap-2.5">
                    {currentContent.map((_, i) => (
                      <button key={i} onClick={() => setCurrentContentIdx(i)}
                        className={`h-1.5 rounded-full transition-all duration-500 relative overflow-hidden ${i === currentContentIdx ? 'w-12 bg-brand-500 shadow-[0_0_15px_rgba(26,77,255,0.5)]' : 'w-4 bg-white/5 hover:bg-white/10'}`}>
                        {i === currentContentIdx && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setCurrentContentIdx(Math.min(currentContentIdx + 1, currentContent.length - 1))}
                      disabled={currentContentIdx >= currentContent.length - 1}
                      className="btn-primary !h-12 !px-8 group disabled:opacity-30"
                    >
                      <span>Proceed</span>
                      <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    {currentContentIdx === currentContent.length - 1 && (
                      <button onClick={handleEnd} className="btn-secondary !text-accent-green !border-accent-green/20 !bg-accent-green/5 hover:!bg-accent-green/10 !h-12 !px-8">
                        <Trophy size={18} />
                        <span>Finalize</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Neural lab tip */}
            <div className="glass-card border-brand-500/10 !bg-brand-500/[0.02] p-6 flex items-start gap-4 shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                <Brain size={20} className="text-brand-400" />
              </div>
              <p className="text-sm text-white/40 font-body leading-relaxed">
                Neural link active. To enable dynamic content scaling, ensure your <Link to="/emotion" className="text-brand-400 font-bold hover:underline">Emotion Lab</Link> stream is initialized. The system will adapt difficulty based on detected confusion or engagement levels.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card border-white/5 !p-8 shadow-xl">
              <h3 className="font-display font-bold text-xs text-white/20 uppercase tracking-[0.2em] mb-6">Session_Metadata</h3>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                    <BookOpen size={18} className="text-white/40" />
                  </div>
                  <div>
                    <div className="text-[10px] text-white/20 uppercase font-display font-bold tracking-widest">Subject</div>
                    <div className="text-sm text-white font-display font-bold">{activeSession.subject}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                    <Clock size={18} className="text-white/40" />
                  </div>
                  <div>
                    <div className="text-[10px] text-white/20 uppercase font-display font-bold tracking-widest">Elapsed_Time</div>
                    <div className="text-sm text-white font-mono">00:{activeSession.duration.toString().padStart(2, '0')}:12</div>
                  </div>
                </div>
              </div>
              
              <button onClick={handleEnd} className="w-full mt-10 py-4 rounded-2xl bg-accent-red/5 border border-accent-red/20 text-accent-red font-display font-bold text-xs uppercase tracking-widest hover:bg-accent-red/10 transition-all">
                Terminate Link
              </button>
            </div>
          </div>
        </div>
      ) : (
        // ── Start session form ───────────────────────────────────────────
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 glass-card border-white/5 !p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-5 transition-opacity duration-700">
              <Brain size={160} className="text-white" />
            </div>
            
            <h2 className="font-display font-bold text-2xl text-white mb-10 tracking-tight">Initiate Neural Link</h2>
            <form onSubmit={handleStart} className="space-y-8 relative z-10">
              <div>
                <label className="label">Primary Subject Domain</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SUBJECTS.map((s) => (
                    <button key={s} type="button"
                      onClick={() => setForm({ ...form, subject: s })}
                      className={`px-4 py-3 rounded-xl text-[10px] font-display font-bold uppercase tracking-wider text-center transition-all duration-300 border
                        ${form.subject === s
                          ? 'bg-brand-500/10 border-brand-500 text-brand-400 shadow-[0_0_15px_rgba(26,77,255,0.15)]'
                          : 'bg-black/20 border-white/5 text-white/20 hover:text-white/60 hover:border-white/10'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label className="label">Focus Topic (Optional)</label>
                  <input type="text" className="input-field !bg-black/40" placeholder="e.g. Behavioral Game Theory"
                    value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
                </div>

                <div>
                  <label className="label">Baseline Complexity</label>
                  <div className="flex gap-2">
                    {DIFFICULTIES.map((d) => (
                      <button key={d} type="button"
                        onClick={() => setForm({ ...form, difficultyLevel: d })}
                        className={`flex-1 px-4 py-3 rounded-xl text-[10px] font-display font-bold uppercase tracking-widest transition-all duration-300 border
                          ${form.difficultyLevel === d
                            ? 'bg-brand-500 border-brand-500 text-white shadow-[0_0_20px_rgba(26,77,255,0.4)]'
                            : 'bg-black/20 border-white/5 text-white/20 hover:text-white/60 hover:border-white/10'}`}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button type="submit" disabled={starting} className="btn-primary w-full justify-center !h-14 mt-4 group">
                {starting ? <Loader2 size={24} className="animate-spin" /> : <Play size={20} fill="currentColor" />}
                <span className="text-base">Synchronize Content</span>
              </button>
            </form>
          </div>

          {/* Recent sessions */}
          <div className="lg:col-span-2 glass-card border-white/5 !p-8 shadow-xl flex flex-col">
            <h3 className="font-display font-bold text-lg text-white mb-8">Archived Links</h3>
            {sessions.length > 0 ? (
              <div className="space-y-4 flex-1">
                {sessions.map((s) => (
                  <div key={s._id} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-display font-bold text-[13px] text-white tracking-tight group-hover:text-brand-400 transition-colors">{s.subject}</span>
                      <EmotionBadge emotion={s.emotionSummary?.dominant ?? 'neutral'} size="sm" showEmoji={false} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-[9px] font-display font-bold uppercase tracking-widest text-white/20">
                        <span className="flex items-center gap-1.5"><Clock size={12} className="text-white/10" />{s.duration} MIN</span>
                        <span className="text-white/10">|</span>
                        <span>LVL: {s.difficultyLevel}</span>
                      </div>
                      <span className={`text-[9px] font-display font-bold uppercase tracking-widest ${s.status === 'completed' ? 'text-accent-green opacity-40' : 'text-white/10'}`}>{s.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 opacity-10">
                <div className="text-5xl mb-4">🗄️</div>
                <p className="font-display font-bold text-[10px] uppercase tracking-widest">No archival data</p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-white/5 text-center">
              <p className="text-[10px] text-white/20 font-body leading-relaxed uppercase tracking-widest">Select domain to begin neural bridge</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
