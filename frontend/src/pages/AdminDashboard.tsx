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
    <div className="space-y-10 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-6 relative">
        <div className="relative z-10">
          <h1 className="font-display font-bold text-4xl text-white tracking-tight flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-accent-amber/10 flex items-center justify-center border border-accent-amber/20 shadow-[0_0_20px_rgba(255,184,0,0.1)]">
              <ShieldCheck size={24} className="text-accent-amber" />
            </div>
            Neural Oversight
          </h1>
          <p className="text-white/30 text-lg font-body mt-3">Platform-wide analytics and biological state management</p>
        </div>
        <div className="flex gap-3 items-center relative z-10">
          <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1.5 gap-1 shadow-xl">
            {[7, 30, 90].map((d) => (
              <button key={d} onClick={() => setDays(d)}
                className={`px-5 py-2.5 rounded-xl text-xs font-display font-bold uppercase tracking-widest transition-all duration-300
                  ${days === d ? 'bg-brand-500 text-white shadow-[0_4px_15px_rgba(26,77,255,0.4)]' : 'text-white/30 hover:text-white hover:bg-white/5'}`}>
                {d}d
              </button>
            ))}
          </div>
          <button onClick={load} className="btn-secondary !h-12 !px-5 group">
            <RefreshCw size={16} className={`group-hover:rotate-180 transition-transform duration-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Users, label: 'Core Students', value: analytics?.overview?.totalUsers ?? 0, sub: `+${analytics?.overview?.newUsers ?? 0} new nodes`, color: 'text-brand-400', glow: 'glow-blue' },
          { icon: Activity, label: 'Neural Sessions', value: analytics?.overview?.totalSessions ?? 0, sub: `${analytics?.overview?.activeSessions ?? 0} concurrent`, color: 'text-accent-green', glow: 'glow-green' },
          { icon: TrendingUp, label: 'Detections (Period)', value: analytics?.emotionDistribution?.reduce((s: number, d: any) => s + d.count, 0) ?? 0, sub: `last ${days} days`, color: 'text-accent-cyan', glow: 'glow-blue' },
          { icon: Eye, label: 'Active Streams', value: liveEmotions.length, sub: 'last 5 mins', color: 'text-accent-amber', glow: 'glow-amber' },
        ].map(({ icon: Icon, label, value, sub, color, glow }) => (
          <div key={label} className={`stat-card group !p-7 ${glow} border-white/5`}>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-white/5 mb-6 group-hover:scale-110 transition-transform duration-500`}>
              <Icon size={24} className={color} />
            </div>
            <div className="font-display font-bold text-3xl text-white tracking-tight mb-1">{value}</div>
            <div className="text-[10px] font-display font-bold text-white/30 uppercase tracking-widest">{sub}</div>
            <div className="text-[9px] font-mono text-white/10 mt-2 uppercase">{label}</div>
            <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-20 w-full ${color}`} />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Emotion distribution */}
        <div className="glass-card border-white/5 !p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Biological Distribution</h3>
              <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-[0.2em] mt-1">Global neural baseline</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={emotionBarData} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 600, fontFamily: 'Syne' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, fontSize: 11, fontWeight: 600, color: '#fff' }} 
                cursor={{ fill: 'rgba(255,255,255,0.02)' }} 
              />
              <Bar dataKey="count" radius={[8,8,8,8]}>
                {emotionBarData.map((entry: any, i: number) => (
                  <Cell key={i} fill={entry.fill} fillOpacity={0.6} className="hover:fill-opacity-100 transition-all duration-300" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top subjects */}
        <div className="glass-card border-white/5 !p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Dominant Domains</h3>
              <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-[0.2em] mt-1">High-engagement topic nodes</p>
            </div>
          </div>
          <div className="space-y-6">
            {(analytics?.topSubjects ?? []).slice(0, 5).map((s: any, i: number) => (
              <div key={i} className="group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-white/20">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-sm font-display font-bold text-white group-hover:text-brand-400 transition-colors uppercase tracking-wide">{s._id}</span>
                  </div>
                  <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">{s.sessions} SESSIONS</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden relative">
                  <div 
                    className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1)" 
                    style={{ width: `${Math.min((s.sessions / (analytics?.topSubjects?.[0]?.sessions || 1)) * 100, 100)}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                  </div>
                </div>
              </div>
            ))}
            {(!analytics?.topSubjects || analytics.topSubjects.length === 0) && (
              <div className="text-center py-12 border border-dashed border-white/5 rounded-3xl">
                <p className="text-white/20 font-display font-bold text-xs uppercase tracking-widest">No archival data found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live emotion feed */}
      <div className="glass-card border-white/5 !p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Activity size={40} className="text-white" />
        </div>
        
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-display font-bold text-xs text-white/40 uppercase tracking-[0.2em] flex items-center gap-3">
            <span className="w-2 h-2 bg-accent-red rounded-full animate-pulse shadow-[0_0_10px_rgba(255,61,87,0.8)]" />
            Neural Synchronization Stream
          </h3>
          <span className="text-[10px] font-mono text-white/20 uppercase tracking-widest">{liveEmotions.length} ACTIVE_NODES</span>
        </div>

        {liveEmotions.length > 0 ? (
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {liveEmotions.map((log: any) => (
              <div key={log._id} className="flex items-center gap-6 p-3 rounded-xl hover:bg-white/[0.02] border border-transparent hover:border-white/5 transition-all group">
                <span className="font-mono text-[10px] text-white/10 w-24 flex-shrink-0 group-hover:text-white/30 transition-colors">
                  {format(new Date(log.createdAt), 'HH:mm:ss')}
                </span>
                <span className="text-[13px] font-display font-bold text-white/60 flex-1 truncate group-hover:text-white transition-colors">{log.userId?.name ?? 'Anonymous_Node'}</span>
                <EmotionBadge emotion={log.emotion} confidence={log.confidence} size="sm" />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 bg-black/20 rounded-3xl border border-dashed border-white/5 text-center">
             <p className="text-white/10 font-display font-bold text-[10px] uppercase tracking-[0.3em]">Awaiting biometric synchronization…</p>
          </div>
        )}
      </div>

      {/* User management */}
      <div className="glass-card border-white/5 !p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-10 flex-wrap gap-6">
          <div>
            <h3 className="font-display font-bold text-lg text-white">Identity Registry</h3>
            <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-[0.2em] mt-1">User management and protocol override</p>
          </div>
          <div className="relative group/search">
            <input type="text" className="input-field !py-2.5 !px-5 !pl-11 min-w-[300px]"
              placeholder="Filter by name/email…" value={search}
              onChange={(e) => setSearch(e.target.value)} />
            <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within/search:text-brand-400 transition-colors" />
          </div>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5">
                {['Node Identifier', 'Protocol', 'Baseline', 'Archive', 'Connectivity', 'Override'].map((h) => (
                  <th key={h} className="text-[10px] font-display font-bold text-white/20 uppercase tracking-[0.2em] pb-6 pr-6 first:pl-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-white/[0.02] transition-colors group/row">
                  <td className="py-5 pr-6 first:pl-2">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/10 to-accent-purple/10
                                      flex items-center justify-center border border-white/10 text-brand-400 flex-shrink-0 group-hover/row:scale-110 transition-transform">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-display font-bold text-white text-sm tracking-wide group-hover/row:text-brand-400 transition-colors">{user.name}</div>
                        <div className="text-[10px] font-mono text-white/20 mt-0.5">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 pr-6">
                    <span className={`text-[9px] px-3 py-1 rounded-lg font-display font-bold uppercase tracking-widest border
                      ${user.role === 'admin' ? 'bg-accent-amber/5 text-accent-amber border-accent-amber/20' : 'bg-brand-500/5 text-brand-400 border-brand-500/20'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-5 pr-6 text-[11px] font-display font-bold text-white/40 uppercase tracking-widest">{user.learningLevel}</td>
                  <td className="py-5 pr-6 font-mono text-xs text-white/20">{user.totalSessions}</td>
                  <td className="py-5 pr-6">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-accent-green shadow-[0_0_8px_rgba(0,255,136,0.6)]' : 'bg-white/10'}`} />
                      <span className={`text-[10px] font-display font-bold uppercase tracking-widest ${user.isActive ? 'text-accent-green' : 'text-white/20'}`}>
                        {user.isActive ? 'Synchronized' : 'Offline'}
                      </span>
                    </div>
                  </td>
                  <td className="py-5">
                    <button onClick={() => handleToggleUser(user._id)}
                      className={`p-2 rounded-xl border transition-all duration-300
                        ${user.isActive 
                          ? 'bg-accent-red/5 border-accent-red/10 text-accent-red/40 hover:text-accent-red hover:bg-accent-red/10 hover:border-accent-red/30' 
                          : 'bg-accent-green/5 border-accent-green/10 text-accent-green/40 hover:text-accent-green hover:bg-accent-green/10 hover:border-accent-green/30'}`}
                      title={user.isActive ? 'Restrict Access' : 'Grant Access'}>
                      {user.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr><td colSpan={6} className="py-20 text-center bg-black/20 rounded-b-3xl">
                  <p className="text-white/10 font-display font-bold text-xs uppercase tracking-widest">No matching identities in registry</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
