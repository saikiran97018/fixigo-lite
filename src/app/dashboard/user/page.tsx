import { Suspense } from 'react'
import UserDashboardContent from './UserDashboardContent'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

export default function UserDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center"><LoadingSpinner /></div>}>
      <UserDashboardContent />
    </Suspense>
  )
}