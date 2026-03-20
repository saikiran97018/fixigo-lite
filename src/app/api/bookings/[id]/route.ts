import { NextRequest } from 'next/server'
import { db } from '@/db'
import { bookings, services, users } from '@/db/schema'
import { updateBookingStatusSchema } from '@/lib/validations'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse, notFoundResponse } from '@/lib/api'
import { eq } from 'drizzle-orm'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()

    const id = parseInt(params.id)
    if (isNaN(id)) return errorResponse('Invalid ID')

    const [row] = await db
      .select({
        id: bookings.id,
        userId: bookings.userId,
        technicianId: bookings.technicianId,
        scheduledDate: bookings.scheduledDate,
        status: bookings.status,
        notes: bookings.notes,
        address: bookings.address,
        totalPrice: bookings.totalPrice,
        technicianNote: bookings.technicianNote,
        createdAt: bookings.createdAt,
        service: { id: services.id, title: services.title, category: services.category, duration: services.duration },
        user: { id: users.id, name: users.name, email: users.email, phone: users.phone },
      })
      .from(bookings)
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(users, eq(bookings.userId, users.id))
      .where(eq(bookings.id, id))
      .limit(1)

    if (!row) return notFoundResponse('Booking')

    if (session.role !== 'admin' && row.userId !== session.userId && row.technicianId !== session.userId) {
      return forbiddenResponse()
    }

    return successResponse(row)
  } catch (error) {
    console.error('[BOOKING_GET]', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()

    const id = parseInt(params.id)
    if (isNaN(id)) return errorResponse('Invalid ID')

    const [existing] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1)
    if (!existing) return notFoundResponse('Booking')

    const body = await req.json()
    const parsed = updateBookingStatusSchema.safeParse(body)
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message)

    const { status, technicianNote } = parsed.data

    if (session.role === 'technician') {
      if (existing.technicianId !== session.userId) return forbiddenResponse()
      if (!['accepted', 'rejected', 'completed'].includes(status)) return errorResponse('Invalid status for technician')
    } else if (session.role === 'user') {
      if (existing.userId !== session.userId) return forbiddenResponse()
      if (status !== 'cancelled') return errorResponse('Users can only cancel bookings')
    } else if (session.role !== 'admin') {
      return forbiddenResponse()
    }

    const [updated] = await db.update(bookings)
      .set({ status, technicianNote: technicianNote ?? existing.technicianNote, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning()

    return successResponse(updated)
  } catch (error) {
    console.error('[BOOKING_PATCH]', error)
    return errorResponse('Internal server error', 500)
  }
}
