import { Suspense } from 'react'
import ServicesContent from './ServicesContent'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center"><LoadingSpinner text="Loading services…" /></div>}>
      <ServicesContent />
    </Suspense>
  )
}