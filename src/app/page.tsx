'use client'

import Link from 'next/link'
import Navbar from '@/components/shared/Navbar'
import { useLang } from '@/components/shared/LangProvider'
import { CATEGORY_ICONS } from '@/lib/utils'

const CATEGORIES = ['electrician', 'plumber', 'appliance_repair', 'carpenter', 'painter', 'cleaner']

export default function HomePage() {
  const { t, locale } = useLang()

  const STATS = [
    { value: '2,400+', label: t('home.stats.booked') },
    { value: '320+',   label: t('home.stats.technicians') },
    { value: '4.8★',   label: t('home.stats.rating') },
    { value: '98%',    label: t('home.stats.satisfaction') },
  ]

  const STEPS = [
    { n: '01', title: t('home.how.step1.title'), desc: t('home.how.step1.desc') },
    { n: '02', title: t('home.how.step2.title'), desc: t('home.how.step2.desc') },
    { n: '03', title: t('home.how.step3.title'), desc: t('home.how.step3.desc') },
  ]

  const CATEGORY_LABELS_I18N: Record<string, string> = {
    electrician:     t('cat.electrician'),
    plumber:         t('cat.plumber'),
    appliance_repair:t('cat.appliance_repair'),
    carpenter:       t('cat.carpenter'),
    painter:         t('cat.painter'),
    cleaner:         t('cat.cleaner'),
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-28 pb-20 px-4">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-1/4 w-72 h-72 bg-amber-500/5 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto text-center page-enter">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-orange-500/20 text-orange-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            {t('home.hero.badge')}
          </div>
          <h1 className="font-display font-extrabold text-5xl md:text-7xl text-white leading-tight mb-6">
            {locale === 'hi' ? (
              <>घर की मरम्मत, <span className="gradient-text">सही तरीके से।</span></>
            ) : locale === 'te' ? (
              <>ఇంటి మరమ్మతులు, <span className="gradient-text">సరిగ్గా చేయబడతాయి.</span></>
            ) : (
              <>Home repairs, <span className="gradient-text">done right.</span></>
            )}
          </h1>
          <p className="text-slate-400 text-xl leading-relaxed max-w-2xl mx-auto mb-10">
            {t('home.hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/services" className="px-8 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-semibold text-lg transition-all btn-lift glow-orange">
              {t('home.hero.browse')}
            </Link>
            <Link href="/register?role=technician" className="px-8 py-4 rounded-2xl glass border border-white/10 hover:border-orange-500/30 text-white font-semibold text-lg transition-all btn-lift">
              {t('home.hero.joinTech')}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(s => (
            <div key={s.label} className="glass rounded-2xl p-6 text-center border border-white/8">
              <p className="font-display font-bold text-3xl gradient-text mb-1">{s.value}</p>
              <p className="text-slate-400 text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-3">{t('home.categories.title')}</h2>
            <p className="text-slate-400">{t('home.categories.subtitle')}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map(cat => (
              <Link key={cat} href={`/services?category=${cat}`} className="glass rounded-2xl p-5 text-center card-hover border border-white/8 group">
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{CATEGORY_ICONS[cat]}</div>
                <p className="text-slate-300 text-sm font-medium group-hover:text-white transition-colors">{CATEGORY_LABELS_I18N[cat]}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-3">{t('home.how.title')}</h2>
            <p className="text-slate-400">{t('home.how.subtitle')}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map(s => (
              <div key={s.n} className="glass rounded-2xl p-6 border border-white/8">
                <p className="font-display font-black text-5xl text-orange-500/20 mb-4">{s.n}</p>
                <h3 className="font-display font-bold text-white text-lg mb-2">{s.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="glass-warm rounded-3xl p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
            <h2 className="font-display font-bold text-3xl text-white mb-4">{t('home.cta.title')}</h2>
            <p className="text-slate-400 mb-8">{t('home.cta.subtitle')}</p>
            <Link href="/register" className="inline-block px-8 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-semibold text-lg transition-all btn-lift glow-orange">
              {t('home.cta.btn')}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/8 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center">
              <span className="text-white font-bold text-xs">F</span>
            </div>
            <span className="font-display font-bold text-white">Fixigo<span className="text-orange-500">.</span></span>
          </div>
          <p className="text-slate-500 text-sm">© 2025 Fixigo Lite. Built with Next.js & Drizzle ORM.</p>
          <div className="flex gap-6">
            <Link href="/services" className="text-slate-500 hover:text-white text-sm transition-colors">{t('nav.services')}</Link>
            <Link href="/contact" className="text-slate-500 hover:text-white text-sm transition-colors">Contact</Link>
            <Link href="/register" className="text-slate-500 hover:text-white text-sm transition-colors">{t('nav.getStarted')}</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
