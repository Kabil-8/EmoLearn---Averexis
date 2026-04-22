import { useState, FormEvent } from 'react'
import { useAuth } from '@/context/AuthContext'
import api from '@/api'
import { User, Save, Loader2, Check } from 'lucide-react'

const LEVELS = ['beginner', 'intermediate', 'advanced']
const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Literature', 'Programming', 'Economics']

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({
    name: user?.name ?? '',
    learningLevel: user?.learningLevel ?? 'beginner',
    preferredSubjects: [] as string[],
  })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })
  const [saving, setSaving] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleProfile = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess('')
    try {
      await api.put('/users/profile', form)
      await refreshUser()
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile')
    } finally { setSaving(false) }
  }

  const handlePassword = async (e: FormEvent) => {
    e.preventDefault()
    setSavingPw(true); setError(''); setSuccess('')
    try {
      await api.put('/auth/password', pwForm)
      setSuccess('Password updated!')
      setPwForm({ currentPassword: '', newPassword: '' })
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update password')
    } finally { setSavingPw(false) }
  }

  const toggleSubject = (s: string) => {
    setForm((f) => ({
      ...f,
      preferredSubjects: f.preferredSubjects.includes(s)
        ? f.preferredSubjects.filter((x) => x !== s)
        : [...f.preferredSubjects, s],
    }))
  }

  return (
    <div className="space-y-10 animate-fade-in pb-10 max-w-2xl mx-auto">
      <div className="relative z-10">
        <h1 className="font-display font-bold text-4xl text-white tracking-tight flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent-purple/10 flex items-center justify-center border border-accent-purple/20 shadow-[0_0_20px_rgba(167,139,250,0.1)]">
            <User size={24} className="text-accent-purple" />
          </div>
          Profile Settings
        </h1>
        <p className="text-white/30 text-lg font-body mt-3">Manage your neural identity and learning preferences</p>
      </div>

      {(success || error) && (
        <div className={`p-5 rounded-2xl flex items-center gap-4 text-sm font-display font-bold uppercase tracking-wide animate-slide-up border ${success ? 'bg-accent-green/5 border-accent-green/20 text-accent-green' : 'bg-accent-red/5 border-accent-red/20 text-accent-red'}`}>
          {success ? <Check size={18} className="animate-pulse" /> : <div className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />}
          {success || error}
        </div>
      )}

      {/* Avatar / Identity Card */}
      <div className="glass-card border-white/5 !p-8 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:rotate-12 transition-transform duration-700">
          <User size={100} className="text-white" />
        </div>
        
        <div className="flex items-center gap-8 relative z-10">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-brand-500 via-accent-purple to-accent-cyan
                          flex items-center justify-center text-4xl font-display font-black text-white p-1 shadow-2xl relative group-hover:scale-105 transition-transform duration-500">
            <div className="w-full h-full bg-surface-base/60 rounded-[22px] flex items-center justify-center border border-white/20">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <div className="text-[10px] font-display font-bold text-white/20 uppercase tracking-[0.3em] mb-1">Authenticated_User</div>
              <div className="font-display font-bold text-3xl text-white tracking-tight">{user?.name}</div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-[9px] font-display font-bold bg-brand-500/10 text-brand-400 px-3 py-1.5 rounded-lg uppercase tracking-widest border border-brand-500/20">
                Type: {user?.role}
              </span>
              <span className="text-[9px] font-display font-bold bg-white/5 text-white/40 px-3 py-1.5 rounded-lg uppercase tracking-widest border border-white/5">
                Baseline: {user?.learningLevel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile form */}
      <form onSubmit={handleProfile} className="glass-card border-white/5 !p-10 shadow-xl space-y-10">
        <div>
          <h3 className="font-display font-bold text-xs text-white/20 uppercase tracking-[0.2em] mb-8">Identity_Parameters</h3>
          
          <div className="space-y-8">
            <div>
              <label className="label">Public Identifier</label>
              <input type="text" className="input-field !bg-black/40" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
            </div>

            <div>
              <label className="label">Cognitive Difficulty Baseline</label>
              <div className="flex gap-3">
                {LEVELS.map((l) => (
                  <button key={l} type="button"
                    onClick={() => setForm({ ...form, learningLevel: l })}
                    className={`flex-1 px-4 py-3.5 rounded-xl text-[10px] font-display font-bold uppercase tracking-widest transition-all duration-300 border
                      ${form.learningLevel === l ? 'bg-brand-500 border-brand-500 text-white shadow-[0_0_20px_rgba(26,77,255,0.4)]' : 'bg-black/20 border-white/5 text-white/20 hover:text-white/60'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Neural Domains of Interest</label>
              <div className="flex flex-wrap gap-3">
                {SUBJECTS.map((s) => (
                  <button key={s} type="button" onClick={() => toggleSubject(s)}
                    className={`px-4 py-2.5 rounded-xl text-[10px] font-display font-bold uppercase tracking-wider transition-all duration-300 border
                      ${form.preferredSubjects.includes(s) ? 'bg-brand-500/10 text-brand-400 border-brand-500/40 shadow-lg shadow-brand-500/5' : 'bg-black/20 text-white/20 border-white/5 hover:border-white/10 hover:text-white/60'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary w-full justify-center group !h-14">
          {saving ? <Loader2 size={24} className="animate-spin" /> : <Save size={20} />}
          <span className="text-base">Commit Profile Upgrades</span>
        </button>
      </form>

      {/* Password form */}
      <form onSubmit={handlePassword} className="glass-card border-white/5 !p-10 shadow-xl space-y-8">
        <h3 className="font-display font-bold text-xs text-white/20 uppercase tracking-[0.2em]">Security_Authentication</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div>
            <label className="label">Current Secret</label>
            <input type="password" className="input-field !bg-black/40" placeholder="••••••••"
              value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="label">New Secret</label>
            <input type="password" className="input-field !bg-black/40" placeholder="Min. 6 characters"
              value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} minLength={6} />
          </div>
        </div>
        <button type="submit" disabled={savingPw} className="btn-primary w-full justify-center !h-14 group">
          {savingPw ? <Loader2 size={24} className="animate-spin" /> : <Save size={20} />}
          <span className="text-base">Rotate Security Key</span>
        </button>
      </form>
    </div>
  )
}
