'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useLang } from '@/components/shared/LangProvider'

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultRole = (searchParams.get('role') as 'user' | 'technician') || 'user'
  const { t } = useLang()

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: defaultRole, phone: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (form.name.length < 2) e.name = 'Name must be at least 2 characters'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email'
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError('')
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password, role: form.role, phone: form.phone || undefined }),
      })
      const data = await res.json()
      if (!data.success) { setApiError(data.error || 'Registration failed'); return }
      router.push(data.data.user.role === 'technician' ? '/dashboard/technician' : '/dashboard/user')
      router.refresh()
    } catch { setApiError('Network error. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-3xl" />
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      <div className="relative w-full max-w-md page-enter">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center glow-orange-sm">
              <span className="text-white font-bold">F</span>
            </div>
            <span className="font-display font-bold text-2xl text-white group-hover:text-orange-400 transition-colors">
              Fixigo<span className="text-orange-500">.</span>
            </span>
          </Link>
          <h1 className="font-display font-bold text-2xl text-white mt-6 mb-2">{t('auth.register.title')}</h1>
          <p className="text-slate-400 text-sm">{t('auth.register.subtitle')}</p>
        </div>

        <div className="glass rounded-3xl p-8 border border-white/8">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6 p-1 glass rounded-xl">
            {(['user', 'technician'] as const).map(r => (
              <button key={r} type="button" onClick={() => setForm({ ...form, role: r })}
                className={`py-2.5 rounded-lg text-sm font-medium transition-all ${form.role === r ? 'bg-orange-500 text-white glow-orange-sm' : 'text-slate-400 hover:text-white'}`}>
                {r === 'user' ? t('auth.register.homeowner') : t('auth.register.technician')}
              </button>
            ))}
          </div>

          {apiError && <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{apiError}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">{t('auth.register.name')}</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="John Doe" className="input-field" />
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">{t('auth.login.email')}</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com" className="input-field" />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">{t('auth.register.phone')} <span className="text-slate-500">{t('auth.register.phoneOptional')}</span></label>
              <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">{t('auth.login.password')}</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 8 characters" className="input-field" />
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">{t('auth.register.confirm')}</label>
              <input type="password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password" className="input-field" />
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-400">{errors.confirmPassword}</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-semibold transition-all btn-lift glow-orange disabled:opacity-60 disabled:cursor-not-allowed mt-2">
              {loading ? t('auth.register.creating') : t('auth.register.btn')}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            {t('auth.register.hasAccount')}{' '}
            <Link href="/login" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">{t('auth.register.signin')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
