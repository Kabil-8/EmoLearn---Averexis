import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { learningApi, emotionApi } from '@/api'
import { EMOTION_CONFIG, getEmotionConfig } from '@/utils/emotions'
import EmotionBadge from '@/components/common/EmotionBadge'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { Brain, BookOpen, Clock, TrendingUp, ArrowRight, Zap, Target } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuth()
  const [learningStats, setLearningStats] = useState<any>(null)
  const [emotionStats, setEmotionStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const [ls, es] = await Promise.all([
          learningApi.getStats(),
          emotionApi.stats({ days: 7 }),
        ])
        setLearningStats(ls.data.data)
        setEmotionStats(es.data.data)
      } catch (e) { /* graceful fallback */ }
      finally { setLoading(false) }
    }
    fetch()
  }, [])

  const radarData = emotionStats?.distribution?.map((d: any) => ({
    emotion: getEmotionConfig(d._id).label,
    value: d.count,
    fullMark: emotionStats.total || 10,
  })) ?? []

  const barData = emotionStats?.distribution?.map((d: any) => ({
    name: getEmotionConfig(d._id).label,
    count: d.count,
    fill: getEmotionConfig(d._id).color,
  })) ?? []

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-surface-overlay rounded-2xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-28 bg-surface-overlay rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="h-72 bg-surface-overlay rounded-2xl" />
          <div className="h-72 bg-surface-overlay rounded-2xl" />
        </div>
      </div>
    )
  }

  const dominantEmotion = emotionStats?.distribution?.[0]?._id ?? 'neutral'

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      {/* ── Hero greeting ───────────────────────────────────────────────── */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 via-accent-purple to-accent-cyan rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000" />
        <div className="glass-card relative overflow-hidden !p-8 border-white/5 bg-surface-overlay/20 border-gradient [--bg:#111827]">
          <div className="absolute right-0 top-0 w-96 h-96 bg-brand-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-[80px] animate-pulse-slow" />
          <div className="absolute left-1/2 bottom-0 w-64 h-64 bg-accent-purple/10 rounded-full translate-y-1/2 blur-[60px]" />
          
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-white/40 font-display font-bold text-xs uppercase tracking-[0.2em] mb-3">{greeting()},</p>
                <h1 className="font-display font-bold text-5xl text-white tracking-tight">
                  {user?.name} <span className="animate-float inline-block">👋</span>
                </h1>
                <p className="text-white/30 text-lg font-body mt-4 max-w-xl leading-relaxed">
                  {learningStats?.totalSessions > 0
                    ? `You've mastered ${learningStats.totalSessions} sessions with a stellar ${learningStats.avgEngagement}% engagement rate.`
                    : "Ready to unlock your potential? Start your first AI-driven learning session today."}
                </p>
              </div>
              <div className="flex flex-shrink-0">
                <Link to="/emotion" className="btn-primary !h-14 !px-8 group">
                  <Brain size={20} className="group-hover:rotate-12 transition-transform" />
                  <span>Start New Session</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stat cards ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: BookOpen, label: 'Sessions', value: learningStats?.totalSessions ?? 0, color: 'text-brand-400', glow: 'glow-blue', sub: 'total completed' },
          { icon: Clock, label: 'Time', value: `${user?.totalLearningTime ?? 0}m`, color: 'text-accent-cyan', glow: 'glow-blue', sub: 'total minutes' },
          { icon: TrendingUp, label: 'Engagement', value: `${learningStats?.avgEngagement ?? 0}%`, color: 'text-accent-green', glow: 'glow-green', sub: 'average score' },
          { icon: Brain, label: 'Detections', value: emotionStats?.total ?? 0, color: 'text-accent-amber', glow: 'glow-amber', sub: 'past week' },
        ].map(({ icon: Icon, label, value, color, glow, sub }) => (
          <div key={label} className={`stat-card group !p-7 ${glow} border-white/5`}>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-white/5 mb-6 group-hover:scale-110 transition-transform duration-500`}>
              <Icon size={24} className={color} />
            </div>
            <div className="font-display font-bold text-3xl text-white tracking-tight mb-1">{value}</div>
            <div className="text-[10px] font-display font-bold text-white/30 uppercase tracking-widest">{sub}</div>
            
            {/* Subtle bottom bar */}
            <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-20 w-full ${color}`} />
          </div>
        ))}
      </div>

      {/* ── Charts row ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Emotion radar */}
        <div className="glass-card border-white/5 !p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Emotion Spectrum</h3>
              <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-widest mt-1">Holistic distribution</p>
            </div>
          </div>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="emotion" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 600, fontFamily: 'Syne' }} />
                <Radar name="Emotions" dataKey="value" stroke="#1a4dff" fill="#1a4dff" fillOpacity={0.15} strokeWidth={3} dot={{ r: 4, fill: '#1a4dff' }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-white/20 text-sm font-body gap-4">
              <div className="w-12 h-12 rounded-full border border-dashed border-white/10" />
              Capture detections to see your spectrum
            </div>
          )}
        </div>

        {/* Bar chart */}
        <div className="glass-card border-white/5 !p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Frequency Analysis</h3>
              <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-widest mt-1">Detection count per state</p>
            </div>
          </div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} barSize={32}>
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 600, fontFamily: 'Syne' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, fontSize: 11, fontWeight: 600, color: '#fff' }}
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                />
                <Bar dataKey="count" radius={[8, 8, 8, 8]}>
                  {barData.map((entry: any, i: number) => (
                    <Cell key={i} fill={entry.fill} fillOpacity={0.6} className="hover:fill-opacity-100 transition-all duration-300" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-white/20 text-sm font-body gap-4">
              <div className="w-12 h-12 rounded-full border border-dashed border-white/10" />
              Insufficient detection data
            </div>
          )}
        </div>
      </div>

      {/* ── Recent sessions + quick actions ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card border-white/5 !p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Recent Activity</h3>
              <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-widest mt-1">Live learning sessions</p>
            </div>
            <Link to="/history" className="text-[10px] font-display font-bold text-brand-400 hover:text-brand-300 transition-colors uppercase tracking-widest bg-brand-500/5 px-4 py-2 rounded-full border border-brand-500/10">
              Analysis History
            </Link>
          </div>
          {learningStats?.recentSessions?.length > 0 ? (
            <div className="space-y-4">
              {learningStats.recentSessions.map((s: any) => (
                <div key={s._id} className="flex items-center gap-5 p-4 rounded-2xl hover:bg-white/[0.03] border border-transparent hover:border-white/5 transition-all group">
                  <div className="w-12 h-12 rounded-2xl bg-brand-500/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <BookOpen size={20} className="text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-display font-bold text-white truncate mb-1">{s.subject}</div>
                    <div className="text-xs text-white/20 font-body">{s.topic || 'Uncategorized'} · {s.duration}m duration</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:block">
                      <EmotionBadge emotion={s.emotionSummary?.dominant ?? 'neutral'} size="sm" />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[10px] font-display font-bold uppercase tracking-wider ${s.status === 'completed' ? 'text-accent-green' : 'text-white/20'}`}>
                        {s.status}
                      </span>
                      <span className="text-[9px] font-mono text-white/10">{new Date(s.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-black/20 rounded-3xl border border-dashed border-white/5">
              <div className="text-4xl mb-4 opacity-20">📂</div>
              <p className="text-white/20 font-display font-bold text-xs uppercase tracking-widest">
                No activity records found
              </p>
              <Link to="/learning" className="mt-4 inline-block text-brand-400 hover:underline text-xs font-bold">Initiate first session</Link>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="glass-card border-white/5 !p-8 shadow-xl flex flex-col">
          <h3 className="font-display font-bold text-lg text-white mb-8">Neural Shortcuts</h3>
          <div className="space-y-4 flex-1">
            {[
              { to: '/emotion', icon: Brain, label: 'Emotion Lab', desc: 'Real-time neural analysis', color: 'bg-brand-500/5 text-brand-400', border: 'border-brand-500/10' },
              { to: '/learning', icon: Target, label: 'New Session', desc: 'Adaptive learning engine', color: 'bg-accent-green/5 text-accent-green', border: 'border-accent-green/10' },
              { to: '/history', icon: TrendingUp, label: 'Analytics', desc: 'Detailed progress metrics', color: 'bg-accent-amber/5 text-accent-amber', border: 'border-accent-amber/10' },
            ].map(({ to, icon: Icon, label, desc, color, border }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-4 p-4 rounded-2xl hover:bg-white/[0.03] border ${border} transition-all duration-300 group`}>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color} flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-display font-bold text-white group-hover:text-brand-400 transition-colors uppercase tracking-wide">{label}</div>
                  <div className="text-[10px] text-white/20 font-body mt-0.5">{desc}</div>
                </div>
                <ArrowRight size={16} className="text-white/10 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>

          {dominantEmotion && (
            <div className="mt-10 pt-8 border-t border-white/5">
              <p className="text-[10px] font-display font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Current Baseline Mood</p>
              <div className="glass !bg-white/5 rounded-2xl p-5 border-white/5">
                <div className="flex items-center gap-4 mb-3">
                  <div className="text-3xl animate-float">{getEmotionConfig(dominantEmotion).emoji}</div>
                  <EmotionBadge emotion={dominantEmotion} size="md" />
                </div>
                <p className="text-[11px] text-white/40 leading-relaxed font-body italic">
                  "{getEmotionConfig(dominantEmotion).tip}"
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
