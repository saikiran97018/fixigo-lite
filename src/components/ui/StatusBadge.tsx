import { STATUS_COLORS } from '@/lib/utils'

const LABELS: Record<string, string> = {
  pending: '⏳ Pending', accepted: '✅ Accepted',
  rejected: '❌ Rejected', completed: '🎉 Completed', cancelled: '🚫 Cancelled',
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-700'}`}>
      {LABELS[status] ?? status}
    </span>
  )
}
