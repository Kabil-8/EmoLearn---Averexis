import { useEffect, useState } from 'react'
import { adminApi } from '@/api'
import { getEmotionConfig } from '@/utils/emotions'
import EmotionBadge from '@/components/common/EmotionBadge'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { ShieldCheck, Users, TrendingUp, Activity, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [liveEmotions, setLiveEmotions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState(30)
  const [search, setSearch] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [a, u, live] = await Promise.all([
        adminApi.getAnalytics({ days }),
        adminApi.getUsers({ limit: 20 }),
        adminApi.getLiveEmotions(),
      ])
      setAnalytics(a.data.data)
      setUsers(u.data.data.users)
      setLiveEmotions(live.data.data.logs)
    } catch { /* */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [days])

  const handleToggleUser = async (id: string) => {
    try {
      await adminApi.toggleUserActive(id)
      setUsers((prev) => prev.map((u) => u._id === id ? { ...u, isActive: !u.isActive } : u))
    } catch { /* */ }
  }

  const filteredUsers = users.filter((u) =>
    !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.includes(search)
  )

  const emotionBarData = analytics?.emotionDistribution?.map((d: any) => ({
    name: getEmotionConfig(d._id).label,
    count: d.count,
    fill: getEmotionConfig(d._id).color,
  })) ?? []

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title flex items-center gap-3">
            <ShieldCheck size={28} className="text-accent-amber" />
            Admin Dashboard
          </h1>
          <p className="section-subtitle">Platform analytics and user management</p>
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex glass rounded-xl p-1 gap-1">
            {[7, 30, 90].map((d) => (
              <button key={d} onClick={() => setDays(d)}
                className={`px-4 py-2 rounded-lg text-sm font-display font-semibold transition-all ${days === d ? 'bg-brand-500 text-white' : 'text-white/50 hover:text-white'}`}>
                {d}d
              </button>
            ))}
          </div>
          <button onClick={load} className="btn-secondary">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Students', value: analytics?.overview?.totalUsers ?? 0, sub: `+${analytics?.overview?.newUsers ?? 0} new`, color: 'text-brand-400' },
          { icon: Activity, label: 'Total Sessions', value: analytics?.overview?.totalSessions ?? 0, sub: `${analytics?.overview?.activeSessions ?? 0} active now`, color: 'text-accent-green' },
          { icon: TrendingUp, label: 'Emotions (Period)', value: analytics?.emotionDistribution?.reduce((s: number, d: any) => s + d.count, 0) ?? 0, sub: `last ${days} days`, color: 'text-accent-cyan' },
          { icon: Eye, label: 'Live Activity', value: liveEmotions.length, sub: 'last 5 mins', color: 'text-accent-amber' },
        ].map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="stat-card">
            <div className={`${color} mb-2`}><Icon size={20} /></div>
            <div className="font-display font-bold text-2xl text-white">{value}</div>
            <div className="text-xs text-white/50">{sub}</div>
            <div className="text-xs text-white/30 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emotion distribution */}
        <div className="glass-card">
          <h3 className="section-title text-lg mb-1">Platform Emotion Distribution</h3>
          <p className="section-subtitle mb-5">All users · {days} day period</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={emotionBarData} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#151b2e', border: '1px solid #1e2640', borderRadius: 12, fontSize: 12 }} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" radius={[6,6,0,0]}>
                {emotionBarData.map((entry: any, i: number) => (
                  <Cell key={i} fill={entry.fill} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top subjects */}
        <div className="glass-card">
          <h3 className="section-title text-lg mb-4">Top Learning Subjects</h3>
          <div className="space-y-3">
            {(analytics?.topSubjects ?? []).slice(0, 6).map((s: any, i: number) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs font-mono text-white/30 w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-body text-white/80">{s._id}</span>
                    <span className="text-xs font-mono text-white/40">{s.sessions} sessions</span>
                  </div>
                  <div className="h-1.5 bg-surface-base rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full" style={{ width: `${Math.min((s.sessions / (analytics?.topSubjects?.[0]?.sessions || 1)) * 100, 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
            {(!analytics?.topSubjects || analytics.topSubjects.length === 0) && (
              <p className="text-white/30 text-sm text-center py-8">No session data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Live emotion feed */}
      <div className="glass-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title text-lg flex items-center gap-2">
            <span className="w-2 h-2 bg-accent-red rounded-full animate-pulse" />
            Live Emotion Feed
          </h3>
          <span className="text-xs text-white/40">{liveEmotions.length} recent detections</span>
        </div>
        {liveEmotions.length > 0 ? (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {liveEmotions.map((log: any) => (
              <div key={log._id} className="flex items-center gap-3 text-xs py-1.5 border-b border-surface-border/20 last:border-0">
                <span className="font-mono text-white/30 w-32 flex-shrink-0">
                  {format(new Date(log.createdAt), 'HH:mm:ss')}
                </span>
                <span className="text-white/60 flex-1">{log.userId?.name ?? 'Unknown User'}</span>
                <EmotionBadge emotion={log.emotion} confidence={log.confidence} size="sm" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/30 text-sm text-center py-6">No recent activity</p>
        )}
      </div>

      {/* User management */}
      <div className="glass-card">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <h3 className="section-title text-lg">User Management</h3>
          <input type="text" className="input-field max-w-xs py-2 text-sm"
            placeholder="Search users…" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border/40">
                {['User', 'Role', 'Level', 'Sessions', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="label text-left pb-3 pr-6 first:pl-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border/20">
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 pr-6">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500/40 to-accent-purple/40
                                      flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-body font-medium text-white text-sm">{user.name}</div>
                        <div className="text-xs text-white/40">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-6">
                    <span className={`text-xs px-2 py-1 rounded-full font-display font-semibold
                      ${user.role === 'admin' ? 'bg-accent-amber/10 text-accent-amber' : 'bg-brand-500/10 text-brand-400'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 pr-6 text-xs text-white/50 capitalize">{user.learningLevel}</td>
                  <td className="py-3 pr-6 font-mono text-xs text-white/50">{user.totalSessions}</td>
                  <td className="py-3 pr-6">
                    <span className={`text-xs font-mono ${user.isActive ? 'text-accent-green' : 'text-accent-red'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3">
                    <button onClick={() => handleToggleUser(user._id)}
                      className="text-white/30 hover:text-white transition-colors p-1 rounded"
                      title={user.isActive ? 'Deactivate' : 'Activate'}>
                      {user.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr><td colSpan={6} className="py-10 text-center text-white/30 text-sm">No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
