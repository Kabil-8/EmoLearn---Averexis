import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSocket } from '@/context/SocketContext'
import {
  LayoutDashboard, Brain, BookOpen, History,
  User, Settings, LogOut, Wifi, WifiOff, ShieldCheck,
  Zap
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/emotion', icon: Brain, label: 'Emotion Lab' },
  { to: '/learning', icon: BookOpen, label: 'Learning' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/profile', icon: User, label: 'Profile' },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const { isConnected } = useSocket()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="w-64 flex-shrink-0 flex flex-col glass border-r border-surface-border/40 fixed h-full z-20">
        {/* Logo */}
        <div className="p-6 border-b border-surface-border/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/40">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-sm">EmoLearn</div>
              <div className="text-xs text-white/40 font-mono">Adaptive Learning</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <>
              <div className="h-px bg-surface-border/40 my-3" />
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={18} />
                <span>Admin Panel</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* Bottom: user info + status */}
        <div className="p-4 border-t border-surface-border/40 space-y-3">
          {/* Connection status */}
          <div className={`flex items-center gap-2 text-xs font-mono px-3 py-2 rounded-lg
            ${isConnected ? 'bg-accent-green/10 text-accent-green' : 'bg-white/5 text-white/40'}`}>
            {isConnected ? <Wifi size={13} /> : <WifiOff size={13} />}
            {isConnected ? 'Live Connected' : 'Offline'}
          </div>

          {/* User */}
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-accent-purple
                            flex items-center justify-center text-xs font-display font-bold text-white flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-body font-medium text-white truncate">{user?.name}</div>
              <div className="text-xs text-white/40 capitalize">{user?.role}</div>
            </div>
            <button
              onClick={() => { logout(); navigate('/login') }}
              className="text-white/30 hover:text-accent-red transition-colors p-1"
              title="Logout"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <main className="flex-1 ml-64 min-h-screen">
        <div className="p-8 max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
