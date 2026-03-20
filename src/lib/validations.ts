import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['user', 'technician']).default('user'),
  phone: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const serviceSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.enum(['electrician', 'plumber', 'appliance_repair', 'carpenter', 'painter', 'cleaner']),
  price: z.number().positive(),
  duration: z.number().int().min(15).default(60),
})

export const bookingSchema = z.object({
  serviceId: z.number().int().positive(),
  scheduledDate: z.string().datetime(),
  address: z.string().min(10),
  notes: z.string().optional(),
})

export const updateBookingStatusSchema = z.object({
  status: z.enum(['accepted', 'rejected', 'completed', 'cancelled']),
  technicianNote: z.string().optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ServiceInput = z.infer<typeof serviceSchema>
export type BookingInput = z.infer<typeof bookingSchema>
