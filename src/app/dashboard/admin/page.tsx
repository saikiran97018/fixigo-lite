'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/shared/Navbar'
import StatusBadge from '@/components/ui/StatusBadge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { formatPrice, formatDate, CATEGORY_LABELS } from '@/lib/utils'

interface User { id: number; name: string; email: string; role: string; phone: string | null; isActive: boolean; createdAt: string }
interface Booking { id: number; scheduledDate: string; status: string; totalPrice: string; createdAt: string; service: { title: string; category: string } | null; user: { name: string; email: string } | null }
interface Service { id: number; title: string; category: string; price: string; duration: number; isAvailable: boolean; technician: { name: string } | null }
interface ContactMsg { id: number; name: string; email: string; phone: string | null; subject: string; message: string; isRead: boolean; createdAt: string }

export default function AdminDashboard() {
  const router = useRouter()
  const [tab, setTab] = useState<'overview' | 'users' | 'bookings' | 'services' | 'messages'>('overview')
  const [users, setUsers] = useState<User[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [messages, setMessages] = useState<ContactMsg[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedMsg, setExpandedMsg] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.success || d.data.user.role !== 'admin') router.push('/')
    })
  }, [router])

  useEffect(() => {
    Promise.all([
      fetch('/api/users').then(r => r.json()),
      fetch('/api/bookings').then(r => r.json()),
      fetch('/api/services').then(r => r.json()),
      fetch('/api/contact').then(r => r.json()),
    ]).then(([u, b, s, m]) => {
      if (u.success) setUsers(u.data)
      if (b.success) setBookings(b.data)
      if (s.success) setServices(s.data)
      if (m.success) setMessages(m.data)
      setLoading(false)
    })
  }, [])

  const handleToggleUser = async (userId: number, isActive: boolean) => {
    const res = await fetch('/api/users', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, isActive: !isActive }),
    })
    const data = await res.json()
    if (data.success) setUsers(p => p.map(u => u.id === userId ? { ...u, isActive: !isActive } : u))
  }

  const handleDeleteService = async (id: number) => {
    if (!confirm('Delete this service?')) return
    const res = await fetch(`/api/services/${id}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) setServices(p => p.filter(s => s.id !== id))
  }

  const handleMarkRead = async (id: number) => {
    const res = await fetch('/api/contact', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    const data = await res.json()
    if (data.success) setMessages(p => p.map(m => m.id === id ? { ...m, isRead: true } : m))
  }

  const handleExpand = (id: number) => {
    setExpandedMsg(expandedMsg === id ? null : id)
    const msg = messages.find(m => m.id === id)
    if (msg && !msg.isRead) handleMarkRead(id)
  }

  const unreadCount = messages.filter(m => !m.isRead).length
  const revenue = bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + Number(b.totalPrice), 0)

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="font-display font-bold text-3xl text-white">Admin Dashboard</h1>
            <p className="text-slate-400 mt-1">Fixigo Lite — Platform Overview</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: 'Users', value: users.filter(u => u.role === 'user').length, icon: '👤', color: 'text-blue-400' },
              { label: 'Technicians', value: users.filter(u => u.role === 'technician').length, icon: '🔧', color: 'text-orange-400' },
              { label: 'Bookings', value: bookings.length, icon: '📋', color: 'text-purple-400' },
              { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, icon: '⏳', color: 'text-amber-400' },
              { label: 'Messages', value: unreadCount > 0 ? `${unreadCount} new` : messages.length, icon: '✉️', color: unreadCount > 0 ? 'text-red-400' : 'text-green-400' },
              { label: 'Revenue', value: formatPrice(revenue), icon: '💰', color: 'text-orange-400' },
            ].map(s => (
              <div key={s.label} className={`glass rounded-2xl p-4 border text-center cursor-pointer transition-all hover:border-orange-500/30 ${s.label === 'Messages' && unreadCount > 0 ? 'border-red-500/30 bg-red-500/5' : 'border-white/8'}`}
                onClick={() => s.label === 'Messages' ? setTab('messages') : undefined}>
                <p className="text-2xl mb-1">{s.icon}</p>
                <p className={`font-display font-bold text-lg ${s.color}`}>{s.value}</p>
                <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-1 glass rounded-xl p-1 mb-6 w-fit">
            {(['overview', 'messages', 'users', 'bookings', 'services'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all relative ${tab === t ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'}`}>
                {t}
                {t === 'messages' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {loading ? <LoadingSpinner /> : (
            <>
              {/* Overview */}
              {tab === 'overview' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="glass rounded-2xl p-5 border border-white/8">
                    <h3 className="font-display font-semibold text-white mb-4">Recent Bookings</h3>
                    <div className="space-y-3">
                      {bookings.slice(0, 6).map(b => (
                        <div key={b.id} className="flex items-center justify-between text-sm">
                          <div>
                            <p className="text-slate-300 font-medium">{b.service?.title ?? '—'}</p>
                            <p className="text-slate-500 text-xs">{b.user?.name} · {formatDate(b.createdAt)}</p>
                          </div>
                          <StatusBadge status={b.status} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent messages preview */}
                  <div className="glass rounded-2xl p-5 border border-white/8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display font-semibold text-white">Recent Messages</h3>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs font-medium border border-red-500/20">
                          {unreadCount} unread
                        </span>
                      )}
                    </div>
                    {messages.length === 0 ? (
                      <p className="text-slate-500 text-sm">No messages yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {messages.slice(0, 5).map(m => (
                          <div key={m.id} className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-white/5 ${!m.isRead ? 'bg-orange-500/5 border border-orange-500/20' : ''}`}
                            onClick={() => setTab('messages')}>
                            <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!m.isRead ? 'bg-orange-500' : 'bg-slate-600'}`} />
                            <div className="min-w-0">
                              <p className="text-white text-sm font-medium truncate">{m.subject}</p>
                              <p className="text-slate-400 text-xs">{m.name} · {m.email}</p>
                              <p className="text-slate-500 text-xs mt-0.5">{formatDate(m.createdAt)}</p>
                            </div>
                          </div>
                        ))}
                        {messages.length > 5 && (
                          <button onClick={() => setTab('messages')} className="text-orange-400 text-xs hover:text-orange-300 transition-colors">
                            View all {messages.length} messages →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Messages */}
              {tab === 'messages' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display font-semibold text-xl text-white">Contact Messages</h2>
                      <p className="text-slate-400 text-sm mt-0.5">
                        {messages.length} total · <span className="text-red-400">{unreadCount} unread</span>
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => messages.filter(m => !m.isRead).forEach(m => handleMarkRead(m.id))}
                        className="px-4 py-2 rounded-xl text-sm border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all">
                        Mark all read
                      </button>
                    )}
                  </div>

                  {messages.length === 0 ? (
                    <div className="glass rounded-3xl p-12 border border-white/8 text-center">
                      <div className="text-5xl mb-4">✉️</div>
                      <p className="text-white font-semibold">No messages yet</p>
                      <p className="text-slate-400 text-sm mt-2">Contact form submissions will appear here.</p>
                    </div>
                  ) : messages.map(msg => (
                    <div key={msg.id}
                      className={`glass rounded-2xl border transition-all ${!msg.isRead ? 'border-orange-500/30 bg-orange-500/3' : 'border-white/8'}`}>
                      {/* Header row */}
                      <div
                        className="flex items-start justify-between gap-4 p-5 cursor-pointer"
                        onClick={() => handleExpand(msg.id)}>
                        <div className="flex items-start gap-3 min-w-0">
                          {/* Unread dot */}
                          <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${!msg.isRead ? 'bg-orange-500' : 'bg-slate-700'}`} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className={`font-semibold text-sm ${!msg.isRead ? 'text-white' : 'text-slate-300'}`}>
                                {msg.subject}
                              </p>
                              {!msg.isRead && (
                                <span className="px-1.5 py-0.5 rounded-full text-xs bg-orange-500/10 text-orange-400 border border-orange-500/20 font-medium">
                                  New
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-400 mt-1">
                              <span className="font-medium text-slate-300">{msg.name}</span>
                              <span>✉️ {msg.email}</span>
                              {msg.phone && <span>📞 {msg.phone}</span>}
                              <span>🕐 {formatDate(msg.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {!msg.isRead && (
                            <button
                              onClick={e => { e.stopPropagation(); handleMarkRead(msg.id) }}
                              className="px-3 py-1 rounded-lg text-xs border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all">
                              Mark read
                            </button>
                          )}
                          <svg
                            className={`w-4 h-4 text-slate-500 transition-transform ${expandedMsg === msg.id ? 'rotate-180' : ''}`}
                            fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>

                      {/* Expanded message body */}
                      {expandedMsg === msg.id && (
                        <div className="px-5 pb-5 border-t border-white/8 pt-4">
                          <div className="glass rounded-xl p-4 border border-white/5">
                            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                          </div>
                          {/* Quick reply links */}
                          <div className="flex gap-3 mt-4">
                            <a
                              href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-sm font-medium transition-all btn-lift">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                              Reply via Email
                            </a>
                            {msg.phone && (
                              <a
                                href={`tel:${msg.phone}`}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-white/10 hover:border-white/20 text-slate-300 hover:text-white text-sm font-medium transition-all">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                Call {msg.phone}
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Users */}
              {tab === 'users' && (
                <div className="space-y-3">
                  {users.map(u => (
                    <div key={u.id} className="glass rounded-xl p-4 border border-white/8 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm font-bold">{u.name[0].toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="text-white font-medium text-sm">{u.name}</p>
                          <p className="text-slate-400 text-xs">{u.email} · <span className="capitalize text-orange-400">{u.role}</span></p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.isActive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                          {u.isActive ? 'Active' : 'Banned'}
                        </span>
                        {u.role !== 'admin' && (
                          <button onClick={() => handleToggleUser(u.id, u.isActive)}
                            className="px-3 py-1 rounded-lg text-xs border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all">
                            {u.isActive ? 'Ban' : 'Unban'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Bookings */}
              {tab === 'bookings' && (
                <div className="space-y-3">
                  {bookings.map(b => (
                    <div key={b.id} className="glass rounded-xl p-4 border border-white/8">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-white font-medium text-sm">{b.service?.title ?? '—'}</p>
                            <StatusBadge status={b.status} />
                          </div>
                          <p className="text-slate-400 text-xs">
                            👤 {b.user?.name} · 📅 {formatDate(b.scheduledDate)} · 💰 {formatPrice(b.totalPrice)}
                          </p>
                        </div>
                        <p className="text-slate-500 text-xs">{formatDate(b.createdAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Services */}
              {tab === 'services' && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {services.map(s => (
                    <div key={s.id} className="glass rounded-2xl p-5 border border-white/8">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-white text-sm">{s.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ${s.isAvailable ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}>
                          {s.isAvailable ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs mb-1">{CATEGORY_LABELS[s.category]}</p>
                      <p className="text-slate-400 text-xs mb-3">By {s.technician?.name ?? '—'}</p>
                      <p className="text-orange-400 font-bold">{formatPrice(s.price)}</p>
                      <button onClick={() => handleDeleteService(s.id)}
                        className="mt-3 w-full py-1.5 rounded-lg text-xs text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all">
                        Delete Service
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
