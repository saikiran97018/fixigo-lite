import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) { return clsx(inputs) }

export const CATEGORY_LABELS: Record<string, string> = {
  electrician: 'Electrician', plumber: 'Plumber',
  appliance_repair: 'Appliance Repair', carpenter: 'Carpenter',
  painter: 'Painter', cleaner: 'Cleaner',
}

export const CATEGORY_ICONS: Record<string, string> = {
  electrician: '⚡', plumber: '🔧', appliance_repair: '🔌',
  carpenter: '🪚', painter: '🎨', cleaner: '🧹',
}

export const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
}

export function formatPrice(price: string | number) {
  return `₹${Number(price).toLocaleString('en-IN')}`
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}
