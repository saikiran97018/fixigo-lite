'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useLang } from '@/components/shared/LangProvider'

export default function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || null
  const { t } = useLang()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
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
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!data.success) { setApiError(data.error || 'Login failed'); return }
      const role = data.data.user.role
      const dest = redirect || (role === 'admin' ? '/dashboard/admin' : role === 'technician' ? '/dashboard/technician' : '/dashboard/user')
      router.push(dest)
      router.refresh()
    } catch { setApiError('Network error. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 relative overflow-hidden">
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
          <h1 className="font-display font-bold text-2xl text-white mt-6 mb-2">{t('auth.login.title')}</h1>
          <p className="text-slate-400 text-sm">{t('auth.login.subtitle')}</p>
        </div>
        <div className="glass rounded-3xl p-8 border border-white/8">
          {apiError && <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{apiError}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">{t('auth.login.email')}</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com" className="input-field" autoComplete="email" />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">{t('auth.login.password')}</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••" className="input-field" autoComplete="current-password" />
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-semibold transition-all btn-lift glow-orange disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {t('auth.login.signing')}
                </span>
              ) : t('auth.login.btn')}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            {t('auth.login.noAccount')}{' '}
            <Link href="/register" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">{t('auth.login.createFree')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}