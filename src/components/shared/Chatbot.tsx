'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useLang } from './LangProvider'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const QUICK_REPLIES: Record<string, string[]> = {
  en: ['How do I book?', 'Available services', 'Cancel a booking', 'Pricing info', 'Contact support'],
  hi: ['बुकिंग कैसे करें?', 'उपलब्ध सेवाएं', 'बुकिंग रद्द करें', 'कीमत जानकारी', 'सहायता'],
  te: ['ఎలా బుక్ చేయాలి?', 'అందుబాటు సేవలు', 'బుకింగ్ రద్దు', 'ధర సమాచారం', 'సహాయం'],
}

export default function Chatbot() {
  const { t, locale } = useLang()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reset and set welcome message whenever locale changes or chat opens
  const initChat = useCallback(() => {
    const welcome = locale === 'hi'
      ? 'नमस्ते! मैं Fixigo सहायक हूं। सेवा बुकिंग, कीमतें, या किसी भी प्रश्न में मदद करता हूं। आप क्या जानना चाहते हैं?'
      : locale === 'te'
      ? 'నమస్కారం! నేను Fixigo సహాయకుడిని. సేవా బుకింగ్, ధరలు, లేదా ఏ ప్రశ్నకైనా సహాయం చేస్తాను. మీకు ఏమి కావాలి?'
      : "Hi! I'm Fixigo's assistant. I can help you book services, check prices, find technicians, and answer any questions. What can I help you with?"
    setMessages([{ role: 'assistant', content: welcome }])
  }, [locale])

  useEffect(() => {
    if (open) {
      initChat()
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [open, locale, initChat])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return
    setMessages(prev => [...prev, { role: 'user', content: text }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, locale }),
      })
      const data = await res.json()
      // API wraps response in data.data.reply
      const reply = data?.data?.reply || data?.reply
      if (reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: reply }])
      } else {
        throw new Error('No reply')
      }
    } catch {
      const errMsg = locale === 'hi'
        ? 'माफ करें, कुछ गड़बड़ हुई। कृपया दोबारा प्रयास करें।'
        : locale === 'te'
        ? 'క్షమించండి, సమస్య వచ్చింది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
        : 'Sorry, something went wrong. Please try again.'
      setMessages(prev => [...prev, { role: 'assistant', content: errMsg }])
    } finally {
      setLoading(false)
    }
  }

  const quickReplies = QUICK_REPLIES[locale] ?? QUICK_REPLIES.en

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full text-white shadow-2xl hover:scale-110 transition-all duration-200 flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #f97316, #f59e0b)' }}
        aria-label="Open chat"
      >
        {open ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-slate-950 animate-pulse" />
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 flex flex-col overflow-hidden"
          style={{
            width: '360px',
            maxWidth: 'calc(100vw - 2rem)',
            maxHeight: '520px',
            background: 'rgba(13,17,23,0.97)',
            border: '1px solid rgba(249,115,22,0.25)',
            borderRadius: '24px',
            boxShadow: '0 25px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)',
            animation: 'slideUp 0.3s ease-out',
          }}
        >
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, #ea580c, #f59e0b)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg style={{ width: '20px', height: '20px', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v3" />
              </svg>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: 'white', fontWeight: '600', fontSize: '14px', margin: 0, fontFamily: 'var(--font-display, sans-serif)' }}>
                {locale === 'hi' ? 'Fixigo सहायक' : locale === 'te' ? 'Fixigo సహాయకుడు' : 'Fixigo Assistant'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', margin: 0 }}>
                  {locale === 'hi' ? 'ऑनलाइन' : locale === 'te' ? 'ఆన్‌లైన్' : 'Online now'}
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
              <svg style={{ width: '14px', height: '14px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: '8px', alignItems: 'flex-start' }}>
                {msg.role === 'assistant' && (
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'linear-gradient(135deg,#f97316,#f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                    <span style={{ color: 'white', fontSize: '10px', fontWeight: '700' }}>F</span>
                  </div>
                )}
                <div style={{
                  maxWidth: '80%',
                  padding: '10px 14px',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  ...(msg.role === 'user'
                    ? { background: 'linear-gradient(135deg,#f97316,#f59e0b)', color: 'white' }
                    : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#e2e8f0' }),
                }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'linear-gradient(135deg,#f97316,#f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ color: 'white', fontSize: '10px', fontWeight: '700' }}>F</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', display: 'flex', gap: '4px' }}>
                  {[0, 150, 300].map(d => (
                    <span key={d} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f97316', display: 'inline-block', animation: `bounce 1.2s ease-in-out ${d}ms infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          {messages.length <= 1 && (
            <div style={{ padding: '0 12px 10px', display: 'flex', flexWrap: 'wrap', gap: '6px', flexShrink: 0 }}>
              {quickReplies.map(q => (
                <button key={q} onClick={() => sendMessage(q)}
                  style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '11px', border: '1px solid rgba(249,115,22,0.35)', color: '#fb923c', background: 'rgba(249,115,22,0.08)', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => { (e.target as HTMLButtonElement).style.background = 'rgba(249,115,22,0.2)' }}
                  onMouseLeave={e => { (e.target as HTMLButtonElement).style.background = 'rgba(249,115,22,0.08)' }}>
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '8px', flexShrink: 0 }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
              placeholder={locale === 'hi' ? 'कुछ भी पूछें…' : locale === 'te' ? 'ఏదైనా అడగండి…' : 'Ask me anything…'}
              style={{ flex: 1, padding: '10px 14px', borderRadius: '16px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', fontSize: '13px', outline: 'none', transition: 'border-color 0.2s' }}
              onFocus={e => { e.target.style.borderColor = 'rgba(249,115,22,0.6)' }}
              onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.12)' }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              style={{ width: '38px', height: '38px', borderRadius: '14px', background: input.trim() && !loading ? 'linear-gradient(135deg,#f97316,#f59e0b)' : 'rgba(255,255,255,0.1)', border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}
            >
              <svg style={{ width: '16px', height: '16px', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
      `}</style>
    </>
  )
}
