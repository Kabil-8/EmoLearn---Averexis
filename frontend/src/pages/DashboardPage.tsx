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
    <div className="space-y-8 animate-fade-in">
      {/* ── Hero greeting ───────────────────────────────────────────────── */}
      <div className="gradient-border glass-card relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-brand-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/50 font-body text-sm mb-1">{greeting()},</p>
              <h1 className="font-display font-bold text-3xl text-white">{user?.name} 👋</h1>
              <p className="text-white/40 text-sm font-body mt-2">
                {learningStats?.totalSessions > 0
                  ? `${learningStats.totalSessions} sessions completed · Avg engagement ${learningStats.avgEngagement}%`
                  : "Start your first learning session to see insights here."}
              </p>
            </div>
            <div className="flex gap-3">
              <Link to="/emotion" className="btn-primary">
                <Brain size={16} /> Start Session
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stat cards ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Total Sessions', value: learningStats?.totalSessions ?? 0, color: 'text-brand-400', sub: 'learning sessions' },
          { icon: Clock, label: 'Learning Time', value: `${user?.totalLearningTime ?? 0}m`, color: 'text-accent-cyan', sub: 'total minutes' },
          { icon: TrendingUp, label: 'Avg Engagement', value: `${learningStats?.avgEngagement ?? 0}%`, color: 'text-accent-green', sub: 'engagement score' },
          { icon: Brain, label: 'Detections', value: emotionStats?.total ?? 0, color: 'text-accent-amber', sub: 'last 7 days' },
        ].map(({ icon: Icon, label, value, color, sub }) => (
          <div key={label} className="stat-card">
            <div className={`${color} mb-3`}><Icon size={20} /></div>
            <div className="font-display font-bold text-2xl text-white">{value}</div>
            <div className="text-xs font-body text-white/50">{sub}</div>
          </div>
        ))}
      </div>

      {/* ── Charts row ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emotion radar */}
        <div className="glass-card">
          <h3 className="section-title text-lg mb-1">Emotion Distribution</h3>
          <p className="section-subtitle mb-4">Last 7 days · {emotionStats?.total ?? 0} detections</p>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e2640" />
                <PolarAngleAxis dataKey="emotion" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'DM Sans' }} />
                <Radar name="Emotions" dataKey="value" stroke="#1a4dff" fill="#1a4dff" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-white/30 text-sm font-body">
              No data yet — start a session to see your emotion radar
            </div>
          )}
        </div>

        {/* Bar chart */}
        <div className="glass-card">
          <h3 className="section-title text-lg mb-1">Emotion Counts</h3>
          <p className="section-subtitle mb-4">Most frequent emotions this week</p>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={28}>
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#151b2e', border: '1px solid #1e2640', borderRadius: 12, fontSize: 12 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {barData.map((entry: any, i: number) => (
                    <Cell key={i} fill={entry.fill} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-white/30 text-sm font-body">
              No data yet
            </div>
          )}
        </div>
      </div>

      {/* ── Recent sessions + quick actions ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-lg">Recent Sessions</h3>
            <Link to="/history" className="btn-ghost text-xs">View all <ArrowRight size={13} /></Link>
          </div>
          {learningStats?.recentSessions?.length > 0 ? (
            <div className="space-y-3">
              {learningStats.recentSessions.map((s: any) => (
                <div key={s._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/3 transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen size={16} className="text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-body font-medium text-white truncate">{s.subject}</div>
                    <div className="text-xs text-white/40">{s.topic || 'General'} · {s.duration}m</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <EmotionBadge emotion={s.emotionSummary?.dominant ?? 'neutral'} size="sm" />
                    <span className={`text-xs font-mono ${s.status === 'completed' ? 'text-accent-green' : 'text-white/30'}`}>
                      {s.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-white/30 font-body text-sm">
              No sessions yet. <Link to="/learning" className="text-brand-400 hover:underline">Start learning</Link>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="glass-card">
          <h3 className="section-title text-lg mb-4">Quick Start</h3>
          <div className="space-y-3">
            {[
              { to: '/emotion', icon: Brain, label: 'Emotion Lab', desc: 'Real-time detection', color: 'bg-brand-500/10 text-brand-400' },
              { to: '/learning', icon: Target, label: 'New Session', desc: 'Adaptive content', color: 'bg-accent-green/10 text-accent-green' },
              { to: '/history', icon: TrendingUp, label: 'Analytics', desc: 'View your progress', color: 'bg-accent-amber/10 text-accent-amber' },
            ].map(({ to, icon: Icon, label, desc, color }) => (
              <Link key={to} to={to}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all duration-200 group">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color} flex-shrink-0`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-body font-medium text-white group-hover:text-brand-300 transition-colors">{label}</div>
                  <div className="text-xs text-white/40">{desc}</div>
                </div>
                <ArrowRight size={14} className="text-white/20 group-hover:text-brand-400 transition-colors" />
              </Link>
            ))}
          </div>

          {dominantEmotion && (
            <div className="mt-4 pt-4 border-t border-surface-border/40">
              <p className="text-xs text-white/40 font-body mb-2">Your dominant mood this week</p>
              <EmotionBadge emotion={dominantEmotion} size="md" />
              <p className="text-xs text-white/30 mt-2 font-body">
                {getEmotionConfig(dominantEmotion).tip}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
