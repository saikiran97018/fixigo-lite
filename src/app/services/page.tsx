'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/shared/Navbar'
import ServiceCard from '@/components/shared/ServiceCard'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useLang } from '@/components/shared/LangProvider'
import { CATEGORY_ICONS } from '@/lib/utils'

const CATEGORIES = ['electrician', 'plumber', 'appliance_repair', 'carpenter', 'painter', 'cleaner']

interface Service {
  id: number; title: string; description: string; category: string
  price: string; duration: number
  technician: { id: number; name: string; email: string } | null
  technicianProfile: { rating: string | null; isVerified: boolean | null } | null
}

export default function ServicesPage() {
  const searchParams = useSearchParams()
  const { t } = useLang()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(searchParams.get('category') || '')

  const CATEGORY_LABELS_I18N: Record<string, string> = {
    electrician:     t('cat.electrician'),
    plumber:         t('cat.plumber'),
    appliance_repair:t('cat.appliance_repair'),
    carpenter:       t('cat.carpenter'),
    painter:         t('cat.painter'),
    cleaner:         t('cat.cleaner'),
  }

  const fetchServices = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (search) params.set('search', search)
    const res = await fetch(`/api/services?${params}`)
    const data = await res.json()
    setServices(data.success ? data.data : [])
    setLoading(false)
  }, [category, search])

  useEffect(() => {
    const timer = setTimeout(fetchServices, 300)
    return () => clearTimeout(timer)
  }, [fetchServices])

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Header */}
      <div className="pt-24 pb-10 px-4 relative">
        <div className="absolute inset-0 bg-grid-pattern opacity-20" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-orange-500/5 rounded-full blur-3xl" />
        <div className="relative max-w-6xl mx-auto text-center">
          <h1 className="font-display font-bold text-4xl md:text-5xl text-white mb-4">{t('services.title')}</h1>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">{t('services.subtitle')}</p>
          <div className="max-w-xl mx-auto relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder={t('services.search')} className="input-field pl-11 text-base" />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-16">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button onClick={() => setCategory('')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!category ? 'bg-orange-500 text-white glow-orange-sm' : 'glass border border-white/10 text-slate-400 hover:text-white'}`}>
            {t('services.all')}
          </button>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat === category ? '' : cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${category === cat ? 'bg-orange-500 text-white glow-orange-sm' : 'glass border border-white/10 text-slate-400 hover:text-white'}`}>
              <span>{CATEGORY_ICONS[cat]}</span>
              {CATEGORY_LABELS_I18N[cat]}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner text={t('services.search') + '…'} />
        ) : services.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display font-semibold text-white text-xl mb-2">{t('services.noResults')}</h3>
            <p className="text-slate-400 text-sm">{t('services.noResultsDesc')}</p>
          </div>
        ) : (
          <>
            <p className="text-slate-500 text-sm mb-6">
              {t('services.showing')} <span className="text-orange-400 font-medium">{services.length}</span>{' '}
              {services.length !== 1 ? t('services.services') : t('services.service')}
              {category ? ` ${t('services.in')} ${CATEGORY_LABELS_I18N[category]}` : ''}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {services.map(s => <ServiceCard key={s.id} service={s} />)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
