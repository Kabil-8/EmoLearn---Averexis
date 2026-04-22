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
    <div className="space-y-10 animate-fade-in pb-10">
      <div className="flex items-start justify-between flex-wrap gap-6 relative">
        <div className="relative z-10">
          <h1 className="font-display font-bold text-4xl text-white tracking-tight flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-accent-cyan/10 flex items-center justify-center border border-accent-cyan/20">
              <History size={24} className="text-accent-cyan" />
            </div>
            Emotion History
          </h1>
          <p className="text-white/30 text-lg font-body mt-3">Quantifying your emotional journey over time</p>
        </div>

        {/* Period selector */}
        <div className="flex items-center gap-1.5 glass rounded-2xl p-1.5 border-white/5 shadow-xl relative z-10">
          {[7, 14, 30].map((d) => (
            <button key={d} onClick={() => setDays(d)}
              className={`px-6 py-2.5 rounded-xl text-xs font-display font-bold uppercase tracking-widest transition-all duration-300
                ${days === d ? 'bg-brand-500 text-white shadow-[0_0_20px_rgba(26,77,255,0.4)]' : 'text-white/30 hover:text-white hover:bg-white/5'}`}>
              {d} Day Span
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-8 animate-pulse">
          <div className="grid grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-32 bg-surface-overlay/50 rounded-2xl border border-white/5" />)}
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 h-80 bg-surface-overlay/50 rounded-2xl border border-white/5" />
            <div className="h-80 bg-surface-overlay/50 rounded-2xl border border-white/5" />
          </div>
        </div>
      ) : (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats?.distribution?.slice(0, 4).map((d: any) => {
              const cfg = getEmotionConfig(d._id)
              return (
                <div key={d._id} className="stat-card group !p-6 border-white/5 hover:!border-white/10 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-6">
                    <div className="text-4xl group-hover:scale-125 transition-transform duration-500">{cfg.emoji}</div>
                    <div className={`text-[10px] font-display font-bold uppercase tracking-widest bg-white/5 px-2 py-1 rounded-lg`} style={{ color: cfg.color }}>
                      {stats.total > 0 ? Math.round((d.count / stats.total) * 100) : 0}% Share
                    </div>
                  </div>
                  <div className="font-display font-bold text-3xl text-white tracking-tight mb-1">{d.count}</div>
                  <div className="text-[10px] font-display font-bold text-white/30 uppercase tracking-widest">{cfg.label} detections</div>
                  
                  {/* Decorative line */}
                  <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-current to-transparent opacity-10" style={{ color: cfg.color }} />
                </div>
              )
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Timeline area chart */}
            <div className="lg:col-span-2 glass-card border-white/5 !p-8 shadow-2xl overflow-hidden relative group">
              <div className="relative z-10">
                <h3 className="font-display font-bold text-lg text-white mb-2">Longitudinal Trends</h3>
                <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-[0.2em] mb-10 text-glow">Detection intensity across temporal axis</p>
                {timelineData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={timelineData}>
                      <defs>
                        {EMOTION_LINES.map(({ key, color }) => (
                          <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={color} stopOpacity={0} />
                          </linearGradient>
                        ))}
                      </defs>
                      <XAxis dataKey="date"
                        tickFormatter={(v) => { try { return format(parseISO(v), 'MMM d') } catch { return v } }}
                        tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10, fontWeight: 600, fontFamily: 'Syne' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'rgba(255,255,255,0.15)', fontSize: 9 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, fontSize: 11, color: '#fff' }}
                        cursor={{ stroke: 'rgba(255,255,255,0.05)', strokeWidth: 2 }}
                      />
                      {EMOTION_LINES.map(({ key, color }) => (
                        <Area key={key} type="monotone" dataKey={key} stroke={color} strokeWidth={3}
                          fill={`url(#grad-${key})`} dot={false} strokeOpacity={0.6} />
                      ))}
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-72 flex flex-col items-center justify-center text-white/20 text-sm gap-4">
                    <div className="w-12 h-12 rounded-full border border-dashed border-white/10" />
                    Archive empty for selected span
                  </div>
                )}
              </div>
            </div>

            {/* Pie chart */}
            <div className="glass-card border-white/5 !p-8 shadow-2xl relative overflow-hidden group">
              <h3 className="font-display font-bold text-lg text-white mb-2">Aggregate Share</h3>
              <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-[0.2em] mb-8">Dominant emotional composition</p>
              {pieData.length > 0 ? (
                <div className="space-y-8">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                        paddingAngle={5} dataKey="value" stroke="none">
                        {pieData.map((entry: any, i: number) => (
                          <Cell key={i} fill={entry.color} fillOpacity={0.6} className="hover:fill-opacity-100 transition-all duration-300 transform hover:scale-105" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {pieData.slice(0, 4).map((d: any) => (
                      <div key={d.name} className="flex items-center gap-2 bg-white/5 rounded-xl p-2 border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color, boxShadow: `0 0 10px ${d.color}60` }} />
                        <span className="text-[10px] font-display font-bold text-white/50 truncate uppercase tracking-widest">{d.name}</span>
                        <span className="font-mono text-[10px] text-white/20 ml-auto">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-white/20 text-sm gap-4">
                  <div className="w-12 h-12 rounded-full border border-dashed border-white/10" />
                  No composition data
                </div>
              )}
            </div>
          </div>

          {/* Raw log table */}
          <div className="glass-card border-white/5 !p-8 shadow-2xl relative overflow-hidden group">
            <h3 className="font-display font-bold text-lg text-white mb-8">Raw Detection Stream</h3>
            {logs.length > 0 ? (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5">
                      {['Temporal Node', 'State Spec', 'Confidence', 'Adaptation Protocol'].map((h) => (
                        <th key={h} className="text-[10px] font-display font-bold text-white/20 uppercase tracking-[0.2em] pb-6 pr-6 first:pl-2">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03]">
                    {logs.slice(0, 30).map((log) => (
                      <tr key={log._id} className="hover:bg-white/[0.02] transition-colors group/row">
                        <td className="py-5 pr-6 first:pl-2 font-mono text-[10px] text-white/20 group-hover/row:text-white/40 transition-colors">
                          {format(new Date(log.createdAt), 'MMM d, HH:mm:ss')}
                        </td>
                        <td className="py-5 pr-6">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getEmotionConfig(log.emotion).emoji}</span>
                            <span className="text-[11px] font-display font-bold text-white/60 uppercase tracking-wider">{getEmotionConfig(log.emotion).label}</span>
                          </div>
                        </td>
                        <td className="py-5 pr-6">
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-brand-500 rounded-full" style={{ width: `${Math.round(log.confidence * 100)}%`, opacity: 0.5 }} />
                            </div>
                            <span className="font-mono text-[10px] text-white/40 font-bold">{Math.round(log.confidence * 100)}%</span>
                          </div>
                        </td>
                        <td className="py-5">
                          {log.adaptationTriggered !== 'none' ? (
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-brand-500/5 border border-brand-500/10 text-[9px] font-display font-bold text-brand-400 uppercase tracking-widest">
                              {log.adaptationTriggered.replace(/_/g, ' ')}
                            </div>
                          ) : (
                            <span className="text-[10px] font-mono text-white/10 uppercase">— stable_state</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-24 bg-black/20 rounded-3xl border border-dashed border-white/5">
                <div className="text-5xl mb-6 opacity-10">📑</div>
                <p className="text-white/20 font-display font-bold text-xs uppercase tracking-[0.2em]">
                  No archival detections found
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
