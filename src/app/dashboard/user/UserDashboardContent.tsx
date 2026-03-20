'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/shared/Navbar'
import StatusBadge from '@/components/ui/StatusBadge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useLang } from '@/components/shared/LangProvider'
import { formatPrice, formatDate } from '@/lib/utils'

interface Booking {
  id: number; scheduledDate: string; status: string; address: string
  totalPrice: string; notes: string | null; technicianNote: string | null; createdAt: string
  service: { id: number; title: string; category: string } | null
  user: { id: number; name: string; email: string; phone: string | null } | null
}

export default function UserDashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const justBooked = searchParams.get('booked') === '1'
  const { t } = useLang()

  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [cancellingId, setCancellingId] = useState<number | null>(null)
  const [msg, setMsg] = useState(justBooked ? "🎉 Booking confirmed! We'll notify you when it's accepted." : '')

  useEffect(() => { if (msg) { const tm = setTimeout(() => setMsg(''), 6000); return () => clearTimeout(tm) } }, [msg])

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.success) { router.push('/login'); return }
      if (d.data.user.role !== 'user') { router.push(d.data.user.role === 'admin' ? '/dashboard/admin' : '/dashboard/technician'); return }
      setUser(d.data.user)
    })
  }, [router])

  useEffect(() => {
    fetch('/api/bookings').then(r => r.json()).then(d => { setBookings(d.success ? d.data : []); setLoading(false) })
  }, [])

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel this booking?')) return
    setCancellingId(id)
    const res = await fetch(`/api/bookings/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'cancelled' }) })
    const data = await res.json()
    if (data.success) { setBookings(p => p.map(b => b.id === id ? { ...b, status: 'cancelled' } : b)); setMsg('Booking cancelled.') }
    setCancellingId(null)
  }

  const stats = {
    total: bookings.length,
    active: bookings.filter(b => ['pending', 'accepted'].includes(b.status)).length,
    pending: bookings.filter(b => b.status === 'pending').length,
    completed: bookings.filter(b => b.status === 'completed').length,
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display font-bold text-3xl text-white">{t('dashboard.user.title')}</h1>
              {user && <p className="text-slate-400 mt-1">{t('dashboard.user.welcome')}, {user.name} 👋</p>}
            </div>
            <Link href="/services" className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-medium text-sm transition-all btn-lift glow-orange-sm self-start">
              {t('dashboard.user.book')}
            </Link>
          </div>

          {msg && <div className="mb-6 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">{msg}</div>}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: t('dashboard.stats.total'), value: stats.total, icon: '📋' },
              { label: t('dashboard.stats.active'), value: stats.active, icon: '🔄' },
              { label: t('dashboard.stats.pending'), value: stats.pending, icon: '⏳' },
              { label: t('dashboard.stats.completed'), value: stats.completed, icon: '✅' },
            ].map(s => (
              <div key={s.label} className="glass rounded-2xl p-5 border border-white/8 text-center">
                <p className="text-2xl mb-1">{s.icon}</p>
                <p className="font-display font-bold text-2xl text-white">{s.value}</p>
                <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <h2 className="font-display font-semibold text-xl text-white mb-4">{t('dashboard.user.history')}</h2>
          {loading ? <LoadingSpinner /> : bookings.length === 0 ? (
            <div className="glass rounded-3xl p-12 border border-white/8 text-center">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="font-display font-semibold text-white text-lg mb-2">{t('dashboard.user.noBookings')}</h3>
              <p className="text-slate-400 text-sm mb-6">{t('dashboard.user.noBookingsDesc')}</p>
              <Link href="/services" className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-medium text-sm transition-all btn-lift">
                {t('dashboard.user.explore')}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map(booking => (
                <div key={booking.id} className="glass rounded-2xl p-5 border border-white/8 hover:border-white/15 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-semibold text-white">{booking.service?.title ?? 'Service'}</h3>
                        <StatusBadge status={booking.status} />
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400">
                        <span>📅 {formatDate(booking.scheduledDate)}</span>
                        <span>💰 {formatPrice(booking.totalPrice)}</span>
                        <span>📍 {booking.address.slice(0, 40)}{booking.address.length > 40 ? '…' : ''}</span>
                      </div>
                      {booking.technicianNote && (
                        <div className="mt-3 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm">
                          <span className="font-medium">Technician:</span> {booking.technicianNote}
                        </div>
                      )}
                    </div>
                    {['pending', 'accepted'].includes(booking.status) && (
                      <button onClick={() => handleCancel(booking.id)} disabled={cancellingId === booking.id}
                        className="px-3 py-1.5 rounded-lg text-sm text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all disabled:opacity-50">
                        {cancellingId === booking.id ? '…' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}