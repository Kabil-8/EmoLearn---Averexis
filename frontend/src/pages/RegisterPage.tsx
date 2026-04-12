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
    <div className="min-h-screen flex bg-surface-base overflow-hidden">
      {/* Left: benefits */}
      <div className="hidden lg:flex w-1/2 relative flex-col items-center justify-center p-12
                      bg-gradient-to-br from-accent-purple/10 via-surface-base to-brand-900/30">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-accent-purple/8 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/3 w-48 h-48 bg-brand-500/8 rounded-full blur-3xl" />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        </div>
        <div className="relative z-10 max-w-md animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-accent-green/10 border border-accent-green/20
                          rounded-full px-4 py-2 text-accent-green text-sm font-display font-semibold mb-6">
            <span className="w-2 h-2 bg-accent-green rounded-full animate-pulse" />
            Free to start
          </div>
          <h1 className="font-display font-bold text-4xl text-white mb-4 leading-tight">
            Your learning,<br />intelligently adapted
          </h1>
          <p className="text-white/50 font-body text-lg mb-8">
            Join thousands of students who learn more effectively with emotion-aware AI.
          </p>
          <ul className="space-y-3">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-center gap-3 text-white/70 font-body text-sm">
                <CheckCircle2 size={18} className="text-accent-green flex-shrink-0" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-white">EmoLearn</span>
          </div>
          <h2 className="font-display font-bold text-3xl text-white">Create your account</h2>
          <p className="text-white/50 font-body mt-2 mb-8">Start your adaptive learning journey today</p>

          {error && (
            <div className="mb-6 p-4 bg-accent-red/10 border border-accent-red/20 rounded-xl text-accent-red text-sm font-body animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Full Name</label>
              <input type="text" className="input-field" placeholder="Alex Johnson"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                required minLength={2} />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input-field" placeholder="you@example.com"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                required />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} className="input-field pr-11"
                  placeholder="Min. 6 characters" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required minLength={6} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {/* Password strength hint */}
              {form.password && (
                <div className="mt-2 flex gap-1">
                  {[1,2,3].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300
                      ${form.password.length >= i * 3
                        ? i === 1 ? 'bg-accent-red' : i === 2 ? 'bg-accent-amber' : 'bg-accent-green'
                        : 'bg-surface-border'}`} />
                  ))}
                </div>
              )}
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3 mt-2">
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
              {isLoading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-white/40 font-body">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
