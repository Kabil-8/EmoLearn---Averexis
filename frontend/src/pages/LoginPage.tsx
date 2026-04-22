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
    <div className="min-h-screen flex bg-surface-base overflow-hidden relative">
      {/* Background Aura */}
      <div className="absolute inset-0 aurora-bg opacity-30 pointer-events-none" />

      {/* Left: decorative panel */}
      <div className="hidden lg:flex w-1/2 relative flex-col items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[120px] animate-pulse-slow" />
          <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-accent-purple/20 rounded-full blur-[100px] animate-pulse-slow font-display delay-1000" />
          {/* Grid dots */}
          <div className="absolute inset-0 opacity-[0.05]"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative z-10 text-center max-w-md animate-fade-in">
          <div className="w-24 h-24 bg-gradient-to-tr from-brand-600 to-brand-400 rounded-[2rem] flex items-center justify-center
                          mx-auto mb-10 shadow-[0_20px_50px_rgba(26,77,255,0.4)] animate-float border border-white/20">
            <Zap size={48} className="text-white fill-white/20" />
          </div>
          <h1 className="font-display font-bold text-5xl text-white mb-6 leading-[1.1] tracking-tight">
            Learn smarter<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-accent-purple to-accent-cyan">with emotion AI</span>
          </h1>
          <p className="font-body text-white/40 text-lg leading-relaxed mb-12">
            Experience the future of education where your platform understands you.
          </p>

          <div className="grid grid-cols-3 gap-6">
            {[
              { emoji: '😊', label: 'Happy', color: 'border-accent-green/20 bg-accent-green/5' },
              { emoji: '🎯', label: 'Focused', color: 'border-brand-500/20 bg-brand-500/5' },
              { emoji: '🤔', label: 'Confused', color: 'border-accent-amber/20 bg-accent-amber/5' },
            ].map(({ emoji, label, color }) => (
              <div key={label} className={`glass rounded-2xl p-4 border transition-transform hover:scale-105 duration-300 ${color}`}>
                <div className="text-3xl mb-2">{emoji}</div>
                <div className="text-[10px] text-white/40 font-display font-bold uppercase tracking-wider">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md animate-slide-up">
          <div className="glass-card !bg-surface-overlay/95 border-white/10 p-10 shadow-2xl">
            <div className="mb-10 text-center lg:text-left">
              <div className="flex items-center gap-2 mb-6 lg:hidden justify-center">
                <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
                  <Zap size={20} className="text-white" />
                </div>
                <span className="font-display font-bold text-2xl text-white">EmoLearn</span>
              </div>
              <h2 className="font-display font-bold text-4xl text-white tracking-tight">Welcome back</h2>
              <p className="text-white/30 font-body mt-3">Continue your personalized learning journey</p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-accent-red/10 border border-accent-red/20 rounded-2xl
                              text-accent-red text-xs font-display font-bold uppercase tracking-wide animate-fade-in flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="label">Account Email</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="name@domain.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="label">Secret Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="input-field pr-12"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                  >
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center group h-14 mt-4">
                {isLoading ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-white/30 font-body">
              Don't have an account?{' '}
              <Link to="/register" className="text-brand-400 hover:text-brand-300 font-bold transition-colors">
                Join EmoLearn
              </Link>
            </p>

            {/* Demo credentials hint */}
            <div className="mt-8 p-5 bg-black/40 border border-white/5 rounded-2xl text-[11px] text-white/20 font-mono relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Zap size={14} className="text-brand-500" />
              </div>
              <div className="font-display text-white/40 text-[10px] mb-2 font-bold uppercase tracking-[0.2em]">Quick Demo Access</div>
              <div className="flex justify-between">
                <span>student@demo.com</span>
                <span className="text-white/10">|</span>
                <span>password123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
