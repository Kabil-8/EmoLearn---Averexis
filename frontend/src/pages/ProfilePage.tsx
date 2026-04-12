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
    <div className="space-y-8 animate-fade-in max-w-2xl">
      <div>
        <h1 className="section-title flex items-center gap-3">
          <User size={28} className="text-accent-purple" />
          Profile Settings
        </h1>
        <p className="section-subtitle">Manage your account and learning preferences</p>
      </div>

      {(success || error) && (
        <div className={`p-4 rounded-xl flex items-center gap-2 text-sm animate-fade-in ${success ? 'bg-accent-green/10 border border-accent-green/20 text-accent-green' : 'bg-accent-red/10 border border-accent-red/20 text-accent-red'}`}>
          {success && <Check size={16} />}
          {success || error}
        </div>
      )}

      {/* Avatar */}
      <div className="glass-card flex items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-purple
                        flex items-center justify-center text-3xl font-display font-bold text-white flex-shrink-0">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="font-display font-bold text-xl text-white">{user?.name}</div>
          <div className="text-sm text-white/50 mt-0.5">{user?.email}</div>
          <div className="flex gap-2 mt-2">
            <span className="text-xs bg-brand-500/10 text-brand-400 px-2 py-1 rounded-full capitalize border border-brand-500/20">
              {user?.role}
            </span>
            <span className="text-xs bg-white/5 text-white/50 px-2 py-1 rounded-full capitalize">
              {user?.learningLevel}
            </span>
          </div>
        </div>
      </div>

      {/* Profile form */}
      <form onSubmit={handleProfile} className="glass-card space-y-6">
        <h2 className="font-display font-bold text-lg text-white">Account Details</h2>

        <div>
          <label className="label">Display Name</label>
          <input type="text" className="input-field" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>

        <div>
          <label className="label">Learning Level</label>
          <div className="flex gap-2">
            {LEVELS.map((l) => (
              <button key={l} type="button"
                onClick={() => setForm({ ...form, learningLevel: l })}
                className={`flex-1 px-3 py-2.5 rounded-xl text-sm font-display font-semibold capitalize transition-all duration-200
                  ${form.learningLevel === l ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25' : 'glass text-white/50 hover:text-white'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Preferred Subjects</label>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((s) => (
              <button key={s} type="button" onClick={() => toggleSubject(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-body transition-all duration-200
                  ${form.preferredSubjects.includes(s) ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' : 'glass text-white/40 hover:text-white border-transparent'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>

      {/* Password form */}
      <form onSubmit={handlePassword} className="glass-card space-y-5">
        <h2 className="font-display font-bold text-lg text-white">Change Password</h2>
        <div>
          <label className="label">Current Password</label>
          <input type="password" className="input-field" placeholder="••••••••"
            value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
        </div>
        <div>
          <label className="label">New Password</label>
          <input type="password" className="input-field" placeholder="Min. 6 characters"
            value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} minLength={6} />
        </div>
        <button type="submit" disabled={savingPw} className="btn-primary">
          {savingPw ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {savingPw ? 'Updating…' : 'Update Password'}
        </button>
      </form>
    </div>
  )
}
