'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/shared/Navbar'
import StatusBadge from '@/components/ui/StatusBadge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { formatPrice, formatDate, CATEGORY_LABELS, CATEGORY_ICONS } from '@/lib/utils'

const CATEGORIES = ['electrician', 'plumber', 'appliance_repair', 'carpenter', 'painter', 'cleaner'] as const

interface Service { id: number; title: string; category: string; price: string; duration: number; isAvailable: boolean; technician?: { id: number } | null }
interface Booking {
  id: number; scheduledDate: string; status: string; address: string; totalPrice: string
  notes: string | null; technicianNote: string | null; createdAt: string
  service: { id: number; title: string; category: string } | null
  user: { id: number; name: string; email: string; phone: string | null } | null
}

export default function TechnicianDashboard() {
  const router = useRouter()
  const [tab, setTab] = useState<'bookings' | 'services' | 'profile'>('bookings')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ name: string; userId: number } | null>(null)
  const [actionId, setActionId] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', category: 'electrician', price: '', duration: '60' })
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)
  const [profile, setProfile] = useState({ bio: '', experience: '' })

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.success) { router.push('/login'); return }
      if (d.data.user.role !== 'technician') { router.push('/dashboard/user'); return }
      setUser(d.data.user)
    })
  }, [router])

  useEffect(() => {
    if (!user) return
    Promise.all([
      fetch('/api/bookings').then(r => r.json()),
      fetch('/api/services').then(r => r.json()),
    ]).then(([bData, sData]) => {
      if (bData.success) setBookings(bData.data)
      if (sData.success) setServices(sData.data.filter((s: Service) => s.technician?.id === user.userId))
      setLoading(false)
    })
  }, [user])

  const showMsg = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 4000) }

  const handleBookingAction = async (id: number, status: string, technicianNote?: string) => {
    setActionId(id)
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, technicianNote }),
    })
    const data = await res.json()
    if (data.success) { setBookings(p => p.map(b => b.id === id ? { ...b, status, technicianNote: technicianNote ?? b.technicianNote } : b)); showMsg(`Booking ${status}.`) }
    setActionId(null)
  }

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!form.title || !form.description || !form.price) { setFormError('Please fill all required fields'); return }
    setFormLoading(true)
    const res = await fetch('/api/services', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, price: parseFloat(form.price), duration: parseInt(form.duration) }),
    })
    const data = await res.json()
    if (data.success) {
      setServices(p => [...p, data.data])
      setShowForm(false)
      setForm({ title: '', description: '', category: 'electrician', price: '', duration: '60' })
      showMsg('Service added!')
    } else setFormError(data.error)
    setFormLoading(false)
  }

  const handleToggleService = async (id: number, isAvailable: boolean) => {
    const res = await fetch(`/api/services/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !isAvailable }),
    })
    const data = await res.json()
    if (data.success) setServices(p => p.map(s => s.id === id ? { ...s, isAvailable: !isAvailable } : s))
  }

  const handleDeleteService = async (id: number) => {
    if (!confirm('Delete this service?')) return
    const res = await fetch(`/api/services/${id}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) setServices(p => p.filter(s => s.id !== id))
  }

  const handleSaveProfile = async () => {
    const res = await fetch('/api/technicians', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    })
    const data = await res.json()
    if (data.success) showMsg('Profile updated!')
  }

  const pendingCount = bookings.filter(b => b.status === 'pending').length

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display font-bold text-3xl text-white">Technician Dashboard</h1>
              {user && <p className="text-slate-400 mt-1">Welcome, {user.name} 🔧</p>}
            </div>
            {pendingCount > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-warm border border-orange-500/20">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                <span className="text-orange-400 text-sm font-medium">{pendingCount} pending</span>
              </div>
            )}
          </div>

          {msg && <div className="mb-6 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">{msg}</div>}

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'My Services', value: services.length, icon: '🛠️' },
              { label: 'Total Bookings', value: bookings.length, icon: '📋' },
              { label: 'Pending', value: pendingCount, icon: '⏳' },
              { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, icon: '✅' },
            ].map(s => (
              <div key={s.label} className="glass rounded-2xl p-5 border border-white/8 text-center">
                <p className="text-2xl mb-1">{s.icon}</p>
                <p className="font-display font-bold text-2xl text-white">{s.value}</p>
                <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 glass rounded-xl p-1 mb-6 w-fit">
            {(['bookings', 'services', 'profile'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'}`}>
                {t === 'bookings' ? '📋 Bookings' : t === 'services' ? '🛠️ Services' : '👤 Profile'}
              </button>
            ))}
          </div>

          {/* Bookings */}
          {tab === 'bookings' && (
            <div className="space-y-4">
              {loading ? <LoadingSpinner /> : bookings.length === 0 ? (
                <div className="glass rounded-3xl p-12 border border-white/8 text-center">
                  <div className="text-5xl mb-4">📭</div>
                  <p className="text-white font-semibold">No bookings yet</p>
                  <p className="text-slate-400 text-sm mt-2">Add services to start receiving bookings.</p>
                </div>
              ) : bookings.map(b => (
                <div key={b.id} className="glass rounded-2xl p-5 border border-white/8">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-semibold text-white">{b.service?.title}</h3>
                        <StatusBadge status={b.status} />
                      </div>
                      <div className="space-y-1 text-sm text-slate-400">
                        <p>👤 {b.user?.name}{b.user?.phone ? ` · ${b.user.phone}` : ''}</p>
                        <p>📅 {formatDate(b.scheduledDate)}</p>
                        <p>📍 {b.address}</p>
                        <p>💰 {formatPrice(b.totalPrice)}</p>
                        {b.notes && <p className="text-slate-300">📝 {b.notes}</p>}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {b.status === 'pending' && (
                        <>
                          <button onClick={() => handleBookingAction(b.id, 'accepted', "I'll be there on time.")} disabled={actionId === b.id}
                            className="px-4 py-2 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 text-sm font-medium transition-all disabled:opacity-50">
                            Accept
                          </button>
                          <button onClick={() => handleBookingAction(b.id, 'rejected')} disabled={actionId === b.id}
                            className="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 text-sm font-medium transition-all disabled:opacity-50">
                            Reject
                          </button>
                        </>
                      )}
                      {b.status === 'accepted' && (
                        <button onClick={() => handleBookingAction(b.id, 'completed')} disabled={actionId === b.id}
                          className="px-4 py-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 text-sm font-medium transition-all disabled:opacity-50">
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Services */}
          {tab === 'services' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-display font-semibold text-lg text-white">My Services</h2>
                <button onClick={() => setShowForm(!showForm)}
                  className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-sm font-medium transition-all btn-lift">
                  {showForm ? '✕ Cancel' : '+ Add Service'}
                </button>
              </div>

              {showForm && (
                <form onSubmit={handleAddService} className="glass rounded-2xl p-6 border border-orange-500/20 mb-6 space-y-4">
                  <h3 className="font-display font-semibold text-white mb-2">New Service</h3>
                  {formError && <p className="text-red-400 text-sm">{formError}</p>}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Title *</label>
                      <input className="input-field" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Electrical Wiring Repair" />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Category *</label>
                      <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Price (₹) *</label>
                      <input type="number" className="input-field" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="500" />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-300 mb-1">Duration (min)</label>
                      <input type="number" className="input-field" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="60" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-300 mb-1">Description *</label>
                    <textarea className="input-field resize-none" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe what this service includes…" />
                  </div>
                  <button type="submit" disabled={formLoading}
                    className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-medium text-sm transition-all btn-lift disabled:opacity-60">
                    {formLoading ? 'Adding…' : 'Add Service'}
                  </button>
                </form>
              )}

              {loading ? <LoadingSpinner /> : services.length === 0 ? (
                <div className="glass rounded-3xl p-12 border border-white/8 text-center">
                  <div className="text-5xl mb-4">🛠️</div>
                  <p className="text-white font-semibold">No services yet</p>
                  <p className="text-slate-400 text-sm mt-2">Add your first service to start getting bookings.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {services.map(s => (
                    <div key={s.id} className="glass rounded-2xl p-5 border border-white/8">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <h3 className="font-semibold text-white">{s.title}</h3>
                          <p className="text-slate-400 text-sm">{CATEGORY_ICONS[s.category]} {CATEGORY_LABELS[s.category]}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.isAvailable ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}>
                          {s.isAvailable ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-orange-400 font-bold">{formatPrice(s.price)} <span className="text-slate-500 font-normal text-xs">· {s.duration} min</span></p>
                      <div className="flex gap-2 mt-4">
                        <button onClick={() => handleToggleService(s.id, s.isAvailable)}
                          className="flex-1 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all">
                          {s.isAvailable ? 'Pause' : 'Activate'}
                        </button>
                        <button onClick={() => handleDeleteService(s.id)}
                          className="py-1.5 px-3 rounded-lg text-xs font-medium text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Profile */}
          {tab === 'profile' && (
            <div className="glass rounded-2xl p-6 border border-white/8 max-w-lg space-y-5">
              <h2 className="font-display font-semibold text-lg text-white">Technician Profile</h2>
              <div>
                <label className="block text-sm text-slate-300 mb-2">Bio</label>
                <textarea className="input-field resize-none" rows={4} value={profile.bio}
                  onChange={e => setProfile({ ...profile, bio: e.target.value })}
                  placeholder="Tell customers about your experience…" />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-2">Years of Experience</label>
                <input type="number" className="input-field" value={profile.experience}
                  onChange={e => setProfile({ ...profile, experience: e.target.value })} placeholder="5" min="0" />
              </div>
              <button onClick={handleSaveProfile}
                className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-medium text-sm transition-all btn-lift">
                Save Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
