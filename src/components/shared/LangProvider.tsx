'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { type Locale, t as translate } from '@/lib/i18n'

interface LangContextType {
  locale: Locale
  setLocale: (l: Locale) => void
  t: (key: string) => string
}

const LangContext = createContext<LangContextType>({
  locale: 'en',
  setLocale: () => {},
  t: (k) => k,
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')

  useEffect(() => {
    const saved = localStorage.getItem('fixigo-locale') as Locale | null
    if (saved && ['en', 'hi', 'te'].includes(saved)) setLocaleState(saved)
  }, [])

  const setLocale = (l: Locale) => {
    setLocaleState(l)
    localStorage.setItem('fixigo-locale', l)
  }

  const t = (key: string) => translate(locale, key)

  return <LangContext.Provider value={{ locale, setLocale, t }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
