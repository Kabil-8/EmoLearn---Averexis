import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Eye, EyeOff, Zap, ArrowRight, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-surface-base overflow-hidden">
      {/* Left: decorative panel */}
      <div className="hidden lg:flex w-1/2 relative flex-col items-center justify-center p-12
                      bg-gradient-to-br from-brand-900/50 via-surface-base to-accent-purple/10">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-accent-purple/10 rounded-full blur-3xl" />
          {/* Grid dots */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        </div>
        <div className="relative z-10 text-center max-w-md animate-fade-in">
          <div className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center
                          mx-auto mb-6 shadow-2xl shadow-brand-500/40 animate-glow">
            <Zap size={32} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-4xl text-white mb-4 leading-tight">
            Learn smarter<br />with emotion AI
          </h1>
          <p className="font-body text-white/50 text-lg leading-relaxed">
            Our platform reads your emotions in real-time and adapts your learning
            experience to keep you engaged and thriving.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { emoji: '😊', label: 'Happy → Keep going' },
              { emoji: '🎯', label: 'Focused → Level up' },
              { emoji: '🤔', label: 'Confused → Simplify' },
            ].map(({ emoji, label }) => (
              <div key={label} className="glass rounded-xl p-4 text-center">
                <div className="text-2xl mb-2">{emoji}</div>
                <div className="text-xs text-white/50 font-body">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6 lg:hidden">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-display font-bold text-white">EmoLearn</span>
            </div>
            <h2 className="font-display font-bold text-3xl text-white">Welcome back</h2>
            <p className="text-white/50 font-body mt-2">Sign in to continue your learning journey</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-accent-red/10 border border-accent-red/20 rounded-xl
                            text-accent-red text-sm font-body animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pr-11"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3 mt-2">
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
              {isLoading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-white/40 font-body">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Create one free
            </Link>
          </p>

          {/* Demo credentials hint */}
          <div className="mt-6 p-4 bg-surface-overlay/50 border border-surface-border rounded-xl text-xs text-white/40 font-mono">
            <div className="font-display text-white/60 text-xs mb-2 uppercase tracking-wider">Demo</div>
            student@demo.com · password123
          </div>
        </div>
      </div>
    </div>
  )
}
