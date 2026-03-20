'use client'

import { useState } from 'react'
import { useLang } from './LangProvider'
import { LOCALES, type Locale } from '@/lib/i18n'

export default function LangSwitcher() {
  const { locale, setLocale } = useLang()
  const [open, setOpen] = useState(false)

  const current = LOCALES.find(l => l.code === locale)!

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass border border-white/10 hover:border-orange-500/30 text-sm text-slate-300 hover:text-white transition-all"
      >
        <span>{current.flag}</span>
        <span className="hidden sm:inline">{current.label}</span>
        <svg className={`w-3 h-3 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 glass rounded-xl border border-white/10 overflow-hidden z-50 min-w-[140px] shadow-2xl shadow-black/50">
          {LOCALES.map(l => (
            <button
              key={l.code}
              onClick={() => { setLocale(l.code as Locale); setOpen(false) }}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors hover:bg-white/5 ${locale === l.code ? 'text-orange-400 bg-orange-500/10' : 'text-slate-300'}`}
            >
              <span>{l.flag}</span>
              <span>{l.label}</span>
              {locale === l.code && <span className="ml-auto text-orange-500">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
