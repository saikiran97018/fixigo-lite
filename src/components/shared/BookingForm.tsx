'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatPrice } from '@/lib/utils'

interface Props {
  service: { id: number; title: string; price: string; duration: number; category: string }
}

export default function BookingForm({ service }: Props) {
  const router = useRouter()
  const [form, setForm] = useState({ scheduledDate: '', scheduledTime: '', address: '', notes: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.scheduledDate) e.scheduledDate = 'Date is required'
    if (!form.scheduledTime) e.scheduledTime = 'Time is required'
    if (form.address.length < 10) e.address = 'Please enter a complete address (min 10 characters)'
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
      const scheduledDate = new Date(`${form.scheduledDate}T${form.scheduledTime}:00`).toISOString()
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId: service.id, scheduledDate, address: form.address, notes: form.notes || undefined }),
      })
      const data = await res.json()
      if (!data.success) {
        if (res.status === 401) { router.push('/login?redirect=/booking/' + service.id); return }
        setApiError(data.error || 'Something went wrong')
        return
      }
      router.push('/dashboard/user?booked=1')
    } catch {
      setApiError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const minDate = new Date()
  minDate.setDate(minDate.getDate() + 1)
  const minDateStr = minDate.toISOString().split('T')[0]

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {apiError && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{apiError}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Date <span className="text-orange-500">*</span></label>
          <input type="date" min={minDateStr} value={form.scheduledDate}
            onChange={e => setForm({ ...form, scheduledDate: e.target.value })} className="input-field" />
          {errors.scheduledDate && <p className="mt-1 text-xs text-red-400">{errors.scheduledDate}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Time <span className="text-orange-500">*</span></label>
          <input type="time" value={form.scheduledTime}
            onChange={e => setForm({ ...form, scheduledTime: e.target.value })} className="input-field" />
          {errors.scheduledTime && <p className="mt-1 text-xs text-red-400">{errors.scheduledTime}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Service Address <span className="text-orange-500">*</span></label>
        <textarea rows={3} value={form.address}
          onChange={e => setForm({ ...form, address: e.target.value })}
          placeholder="Enter full address including landmark..." className="input-field resize-none" />
        {errors.address && <p className="mt-1 text-xs text-red-400">{errors.address}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Notes <span className="text-slate-500">(optional)</span></label>
        <textarea rows={2} value={form.notes}
          onChange={e => setForm({ ...form, notes: e.target.value })}
          placeholder="Describe the issue or any special instructions..." className="input-field resize-none" />
      </div>

      <div className="glass-warm rounded-xl p-4">
        <h4 className="text-sm font-semibold text-orange-400 mb-3">Booking Summary</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-slate-300">
            <span>{service.title}</span>
            <span className="text-white font-medium">{formatPrice(service.price)}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Duration</span><span>{service.duration} min</span>
          </div>
          {form.scheduledDate && form.scheduledTime && (
            <div className="flex justify-between text-slate-400">
              <span>Scheduled</span>
              <span>{new Date(`${form.scheduledDate}T${form.scheduledTime}`).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
          )}
          <div className="border-t border-orange-500/20 pt-2 flex justify-between font-semibold">
            <span className="text-white">Total</span>
            <span className="text-orange-400">{formatPrice(service.price)}</span>
          </div>
        </div>
      </div>

      <button type="submit" disabled={loading}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-semibold transition-all btn-lift glow-orange disabled:opacity-60 disabled:cursor-not-allowed">
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Confirming...
          </span>
        ) : 'Confirm Booking'}
      </button>
    </form>
  )
}
