import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Eye, EyeOff, Zap, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react'

const BENEFITS = [
  'Real-time emotion tracking',
  'AI-powered content adaptation',
  'Detailed learning analytics',
  'Personalized difficulty scaling',
]

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setIsLoading(true); setError('')
    try {
      await register(form.name, form.email, form.password)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-surface-base overflow-hidden relative">
      {/* Background Aura */}
      <div className="absolute inset-0 aurora-bg opacity-30 pointer-events-none" />

      {/* Left: benefits */}
      <div className="hidden lg:flex w-1/2 relative flex-col items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-accent-purple/10 rounded-full blur-[120px] animate-pulse-slow" />
          <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-brand-500/10 rounded-full blur-[100px] animate-pulse-slow delay-1000" />
          <div className="absolute inset-0 opacity-[0.05]"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative z-10 max-w-md animate-fade-in">
          <div className="inline-flex items-center gap-3 bg-accent-green/10 border border-accent-green/20
                          rounded-full px-5 py-2 text-accent-green text-[10px] font-display font-bold uppercase tracking-widest mb-10 shadow-[0_0_20px_rgba(0,255,136,0.15)]">
            <span className="w-1.5 h-1.5 bg-accent-green rounded-full animate-pulse shadow-[0_0_5px_rgba(0,255,136,0.8)]" />
            Join the ecosystem
          </div>
          <h1 className="font-display font-bold text-5xl text-white mb-6 leading-tight tracking-tight">
            Your learning,<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-purple via-brand-400 to-accent-cyan">intelligently adapted</span>
          </h1>
          <p className="text-white/40 font-body text-lg mb-12 leading-relaxed">
            Harness the power of emotion-aware AI to unlock a personalized education experience.
          </p>
          <ul className="space-y-6">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-center gap-4 text-white/60 font-body text-base group cursor-default transition-all hover:translate-x-1">
                <div className="w-8 h-8 rounded-full bg-accent-green/10 flex items-center justify-center border border-accent-green/20 group-hover:bg-accent-green/20 transition-all">
                  <CheckCircle2 size={16} className="text-accent-green" />
                </div>
                {b}
              </li>
            ))}
          </ul>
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
              <h2 className="font-display font-bold text-4xl text-white tracking-tight">Create Account</h2>
              <p className="text-white/30 font-body mt-3">Begin your journey with adaptive AI</p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-accent-red/10 border border-accent-red/20 rounded-2xl text-accent-red text-xs font-display font-bold uppercase tracking-wide animate-fade-in flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="label">Display Name</label>
                <input type="text" className="input-field" placeholder="John Doe"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required minLength={2} />
              </div>
              <div>
                <label className="label">Account Email</label>
                <input type="email" className="input-field" placeholder="name@domain.com"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required />
              </div>
              <div>
                <label className="label">Security Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="input-field pr-12"
                    placeholder="Min. 6 characters" value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required minLength={6} />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors">
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {/* Password strength hint */}
                {form.password && (
                  <div className="mt-4 flex gap-1.5 px-1">
                    {[1,2,3].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500
                        ${form.password.length >= i * 3
                          ? i === 1 ? 'bg-accent-red shadow-[0_0_8px_rgba(255,61,87,0.4)]' : i === 2 ? 'bg-accent-amber shadow-[0_0_8px_rgba(255,184,0,0.4)]' : 'bg-accent-green shadow-[0_0_8px_rgba(0,255,136,0.4)]'
                          : 'bg-white/5 opacity-50'}`} />
                    ))}
                  </div>
                )}
              </div>
              <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center group h-14 mt-4">
                {isLoading ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : (
                  <>
                    <span>Initialize Account</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-white/30 font-body">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-400 hover:text-brand-300 font-bold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
