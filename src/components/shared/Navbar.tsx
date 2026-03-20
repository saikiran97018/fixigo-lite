'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import LangSwitcher from './LangSwitcher'
import { useLang } from './LangProvider'

interface SessionUser {
  userId: number
  name: string
  email: string
  role: 'user' | 'technician' | 'admin'
}

export default function Navbar() {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const { t } = useLang()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => { if (d.success) setUser(d.data.user) })
      .catch(() => {})
  }, [pathname])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    router.push('/')
    router.refresh()
  }

  const dashboardHref = user?.role === 'admin'
    ? '/dashboard/admin'
    : user?.role === 'technician'
    ? '/dashboard/technician'
    : '/dashboard/user'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-2xl shadow-black/40' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center glow-orange-sm">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <span className="font-display font-bold text-xl text-white group-hover:text-orange-400 transition-colors">
              Fixigo<span className="text-orange-500">.</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/services" className={`text-sm font-medium transition-colors ${pathname === '/services' ? 'text-orange-400' : 'text-slate-400 hover:text-white'}`}>
              {t('nav.services')}
            </Link>
            <Link href="/contact" className={`text-sm font-medium transition-colors ${pathname === '/contact' ? 'text-orange-400' : 'text-slate-400 hover:text-white'}`}>
              Contact
            </Link>
            {user && (
              <Link href={dashboardHref} className={`text-sm font-medium transition-colors ${pathname.startsWith('/dashboard') ? 'text-orange-400' : 'text-slate-400 hover:text-white'}`}>
                {t('nav.dashboard')}
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <LangSwitcher />
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{user.name[0].toUpperCase()}</span>
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-sm font-medium text-white leading-none">{user.name}</p>
                    <p className="text-xs text-orange-400 capitalize">{user.role}</p>
                  </div>
                </div>
                <button onClick={handleLogout} className="px-4 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all">
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <>
                <Link href="/login" className="px-4 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all">
                  {t('nav.login')}
                </Link>
                <Link href="/register" className="px-4 py-1.5 rounded-lg text-sm font-medium bg-orange-500 hover:bg-orange-400 text-white transition-colors glow-orange-sm btn-lift">
                  {t('nav.getStarted')}
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2 text-slate-400 hover:text-white" onClick={() => setMenuOpen(!menuOpen)}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden glass rounded-xl mb-3 p-4 space-y-3">
            <Link href="/services" className="block text-sm text-slate-300 hover:text-white" onClick={() => setMenuOpen(false)}>{t('nav.services')}</Link>
            <Link href="/contact" className="block text-sm text-slate-300 hover:text-white" onClick={() => setMenuOpen(false)}>Contact</Link>
            {user && <Link href={dashboardHref} className="block text-sm text-slate-300 hover:text-white" onClick={() => setMenuOpen(false)}>{t('nav.dashboard')}</Link>}
            <div className="pt-1"><LangSwitcher /></div>
            <div className="border-t border-white/10 pt-3 flex flex-col gap-2">
              {user ? (
                <button onClick={handleLogout} className="text-sm text-left text-red-400">{t('nav.logout')} ({user.name})</button>
              ) : (
                <>
                  <Link href="/login" className="text-sm text-slate-300" onClick={() => setMenuOpen(false)}>{t('nav.login')}</Link>
                  <Link href="/register" className="text-sm text-orange-400" onClick={() => setMenuOpen(false)}>{t('nav.getStarted')}</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
