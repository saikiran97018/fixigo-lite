'use client'

import Link from 'next/link'
import { useLang } from './LangProvider'
import { CATEGORY_ICONS, formatPrice } from '@/lib/utils'

interface Props {
  service: {
    id: number; title: string; description: string; category: string
    price: string; duration: number
    technician?: { id: number; name: string } | null
    technicianProfile?: { rating: string | null; isVerified: boolean | null } | null
  }
  showBookButton?: boolean
}

export default function ServiceCard({ service, showBookButton = true }: Props) {
  const { t } = useLang()
  const icon = CATEGORY_ICONS[service.category] ?? '🔧'
  const label = t(`cat.${service.category}`)

  return (
    <div className="glass rounded-2xl p-5 card-hover group border border-white/8">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 border border-orange-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20">
          {label}
        </span>
      </div>
      <h3 className="font-display font-semibold text-white text-lg mb-2 line-clamp-1">{service.title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed line-clamp-2 mb-4">{service.description}</p>
      {service.technician && (
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">{service.technician.name[0].toUpperCase()}</span>
          </div>
          <span className="text-slate-400 text-xs">{service.technician.name}</span>
          {service.technicianProfile?.isVerified && <span className="text-blue-400 text-xs">✓ Verified</span>}
          {service.technicianProfile?.rating && Number(service.technicianProfile.rating) > 0 && (
            <span className="ml-auto text-xs text-amber-400">⭐ {Number(service.technicianProfile.rating).toFixed(1)}</span>
          )}
        </div>
      )}
      <div className="flex items-center justify-between pt-4 border-t border-white/8">
        <div>
          <p className="text-orange-400 font-display font-bold text-xl">{formatPrice(service.price)}</p>
          <p className="text-slate-500 text-xs mt-0.5">⏱ {service.duration} min</p>
        </div>
        {showBookButton && (
          <Link href={`/booking/${service.id}`} className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-sm font-medium transition-all btn-lift glow-orange-sm">
            {t('services.bookNow')}
          </Link>
        )}
      </div>
    </div>
  )
}
