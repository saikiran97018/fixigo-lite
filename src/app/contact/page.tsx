'use client'

import { useState } from 'react'
import Navbar from '@/components/shared/Navbar'
import { useLang } from '@/components/shared/LangProvider'

export default function ContactPage() {
  const { t } = useLang()

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = t('contact.nameRequired')
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      e.email = t('contact.emailRequired')
    if (!form.subject.trim()) e.subject = t('contact.subjectRequired')
    if (form.message.length < 10)
      e.message = t('contact.messageRequired')
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)

    if (Object.keys(errs).length > 0) return

    setLoading(true)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!data.success) {
        setErrors({
          message: data.error || 'Failed to send message. Please try again.',
        })
        setLoading(false)
        return
      }

      setSuccess(true)
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      })
    } catch {
      setErrors({ message: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const INFO = [
    {
      icon: '📞',
      label: (
        <a href="tel:7013222647" className="hover:text-orange-400">
          +91 7013222647
        </a>
      ),
    },
    { icon: '✉️', label: t('contact.emailLine') },
    {
      icon: '📍',
      label: 'Krishnapuram, Ranastalam, Andhra Pradesh',
    },
    { icon: '⏰', label: t('contact.hours') },
  ]

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        {/* Header */}
        <div className="max-w-5xl mx-auto text-center mb-12 relative">
          <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-orange-500/5 rounded-full blur-3xl" />

          <h1 className="relative font-display font-bold text-4xl md:text-5xl text-white mb-4">
            {t('contact.title')}
          </h1>
          <p className="relative text-slate-400 max-w-lg mx-auto">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-8">
          {/* Info cards */}
          <div className="lg:col-span-2 space-y-4">
            {INFO.map((item, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-5 border border-white/8 flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-xl flex-shrink-0">
                  {item.icon}
                </div>
                <p className="text-slate-300 text-sm">{item.label}</p>
              </div>
            ))}

            {/* Real Map */}
            <div className="glass rounded-2xl border border-white/8 overflow-hidden">
              <iframe
                src="https://www.google.com/maps?q=18.185653,83.740898&z=15&output=embed"
                width="100%"
                height="200"
                style={{ border: 0 }}
                loading="lazy"
              ></iframe>
            </div>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-3 glass rounded-3xl p-8 border border-white/8">
            {success ? (
              <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center text-3xl mb-4">
                  ✅
                </div>
                <h3 className="font-display font-bold text-white text-xl mb-2">
                  {t('contact.success')}
                </h3>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-4 px-5 py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm transition-all"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-300 mb-2">
                      {t('contact.name')}
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="input-field"
                    />
                    {errors.name && (
                      <p className="text-xs text-red-400">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm text-slate-300 mb-2">
                      {t('contact.email')}
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="input-field"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Subject"
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    className="input-field"
                  />
                </div>

                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  className="input-field"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-orange-500 text-white rounded-xl"
                >
                  {loading ? 'Sending...' : t('contact.send')}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}