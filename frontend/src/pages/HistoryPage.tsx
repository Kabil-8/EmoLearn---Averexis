import { useEffect, useState } from 'react'
import { emotionApi } from '@/api'
import { getEmotionConfig } from '@/utils/emotions'
import EmotionBadge from '@/components/common/EmotionBadge'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts'
import { History, TrendingUp, Calendar, Filter } from 'lucide-react'
import { format, parseISO } from 'date-fns'

export default function HistoryPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [days, setDays] = useState(7)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [logsRes, statsRes] = await Promise.all([
          emotionApi.history({ limit: 100 }),
          emotionApi.stats({ days }),
        ])
        setLogs(logsRes.data.data.logs)
        setStats(statsRes.data.data)
      } catch { /* */ }
      finally { setLoading(false) }
    }
    load()
  }, [days])

  // Process timeline data for line chart
  const timelineData = stats?.timeline?.reduce((acc: any[], entry: any) => {
    const date = entry._id.date
    let dateEntry = acc.find((d: any) => d.date === date)
    if (!dateEntry) {
      dateEntry = { date, happy: 0, focused: 0, confused: 0, bored: 0, sad: 0, neutral: 0 }
      acc.push(dateEntry)
    }
    const emotion = entry._id.emotion as string
    if (emotion in dateEntry) dateEntry[emotion] = entry.count
    return acc
  }, []) ?? []

  // Pie chart data
  const pieData = stats?.distribution?.map((d: any) => ({
    name: getEmotionConfig(d._id).label,
    value: d.count,
    color: getEmotionConfig(d._id).color,
  })) ?? []

  const EMOTION_LINES = [
    { key: 'focused', color: '#4d7aff' },
    { key: 'happy', color: '#00ff88' },
    { key: 'confused', color: '#ffb800' },
    { key: 'bored', color: '#6b7280' },
    { key: 'sad', color: '#60a5fa' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title flex items-center gap-3">
            <History size={28} className="text-accent-cyan" />
            Emotion History
          </h1>
          <p className="section-subtitle">Your emotional patterns and learning trends</p>
        </div>

        {/* Period selector */}
        <div className="flex items-center gap-2 glass rounded-xl p-1">
          {[7, 14, 30].map((d) => (
            <button key={d} onClick={() => setDays(d)}
              className={`px-4 py-2 rounded-lg text-sm font-display font-semibold transition-all duration-200
                ${days === d ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25' : 'text-white/50 hover:text-white'}`}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-6 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-64 bg-surface-overlay rounded-2xl" />)}
        </div>
      ) : (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats?.distribution?.slice(0, 4).map((d: any) => {
              const cfg = getEmotionConfig(d._id)
              return (
                <div key={d._id} className="stat-card">
                  <div className="text-2xl mb-2">{cfg.emoji}</div>
                  <div className="font-display font-bold text-2xl text-white">{d.count}</div>
                  <div className="text-xs text-white/50">{cfg.label} detections</div>
                  <div className="text-xs font-mono mt-1" style={{ color: cfg.color }}>
                    {stats.total > 0 ? Math.round((d.count / stats.total) * 100) : 0}% of total
                  </div>
                </div>
              )
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Timeline line chart */}
            <div className="lg:col-span-2 glass-card">
              <h3 className="section-title text-lg mb-1">Emotion Timeline</h3>
              <p className="section-subtitle mb-5">Daily emotion counts over {days} days</p>
              {timelineData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={timelineData}>
                    <defs>
                      {EMOTION_LINES.map(({ key, color }) => (
                        <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                      ))}
                    </defs>
                    <XAxis dataKey="date"
                      tickFormatter={(v) => { try { return format(parseISO(v), 'MMM d') } catch { return v } }}
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#151b2e', border: '1px solid #1e2640', borderRadius: 12, fontSize: 12 }}
                      cursor={{ stroke: 'rgba(255,255,255,0.1)' }}
                    />
                    {EMOTION_LINES.map(({ key, color }) => (
                      <Area key={key} type="monotone" dataKey={key} stroke={color} strokeWidth={2}
                        fill={`url(#grad-${key})`} dot={false} />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-56 flex items-center justify-center text-white/30 text-sm">No data for this period</div>
              )}
            </div>

            {/* Pie chart */}
            <div className="glass-card">
              <h3 className="section-title text-lg mb-1">Emotion Share</h3>
              <p className="section-subtitle mb-4">Distribution breakdown</p>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                      paddingAngle={3} dataKey="value">
                      {pieData.map((entry: any, i: number) => (
                        <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#151b2e', border: '1px solid #1e2640', borderRadius: 12, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-white/30 text-sm">No data</div>
              )}
              <div className="space-y-1.5 mt-2">
                {pieData.slice(0, 5).map((d: any) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="text-white/60 flex-1">{d.name}</span>
                    <span className="font-mono text-white/40">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Raw log table */}
          <div className="glass-card">
            <h3 className="section-title text-lg mb-5">Detection Log</h3>
            {logs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-surface-border/40">
                      {['Time', 'Emotion', 'Confidence', 'Adaptation'].map((h) => (
                        <th key={h} className="label text-left pb-3 pr-6 first:pl-0">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border/20">
                    {logs.slice(0, 30).map((log) => (
                      <tr key={log._id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 pr-6 font-mono text-xs text-white/40">
                          {format(new Date(log.createdAt), 'MMM d, HH:mm')}
                        </td>
                        <td className="py-3 pr-6">
                          <EmotionBadge emotion={log.emotion} size="sm" />
                        </td>
                        <td className="py-3 pr-6 font-mono text-xs text-white/60">
                          {Math.round(log.confidence * 100)}%
                        </td>
                        <td className="py-3 text-xs text-white/40 font-body">
                          {log.adaptationTriggered !== 'none' ? (
                            <span className="text-brand-400">{log.adaptationTriggered.replace(/_/g, ' ')}</span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-white/30 font-body text-sm">
                No emotion detections yet. Start a session in the Emotion Lab.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
