import { NextRequest } from 'next/server'
import { db } from '@/db'
import { bookings, services, users } from '@/db/schema'
import { bookingSchema } from '@/lib/validations'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, unauthorizedResponse, notFoundResponse } from '@/lib/api'
import { eq, desc } from 'drizzle-orm'

const bookingSelect = {
  id: bookings.id,
  scheduledDate: bookings.scheduledDate,
  status: bookings.status,
  notes: bookings.notes,
  address: bookings.address,
  totalPrice: bookings.totalPrice,
  technicianNote: bookings.technicianNote,
  createdAt: bookings.createdAt,
  service: { id: services.id, title: services.title, category: services.category },
  user: { id: users.id, name: users.name, email: users.email, phone: users.phone },
}

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()

    let rows

    if (session.role === 'admin') {
      rows = await db.select(bookingSelect).from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .leftJoin(users, eq(bookings.userId, users.id))
        .orderBy(desc(bookings.createdAt))
    } else if (session.role === 'technician') {
      rows = await db.select(bookingSelect).from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .leftJoin(users, eq(bookings.userId, users.id))
        .where(eq(bookings.technicianId, session.userId))
        .orderBy(desc(bookings.createdAt))
    } else {
      rows = await db.select(bookingSelect).from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .leftJoin(users, eq(bookings.userId, users.id))
        .where(eq(bookings.userId, session.userId))
        .orderBy(desc(bookings.createdAt))
    }

    return successResponse(rows)
  } catch (error) {
    console.error('[BOOKINGS_GET]', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()
    if (session.role !== 'user') return errorResponse('Only users can book services', 403)

    const body = await req.json()
    const parsed = bookingSchema.safeParse(body)
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message)

    const { serviceId, scheduledDate, address, notes } = parsed.data
    const [service] = await db.select().from(services).where(eq(services.id, serviceId)).limit(1)
    if (!service) return notFoundResponse('Service')
    if (!service.isAvailable) return errorResponse('Service is not available')

    const [booking] = await db.insert(bookings).values({
      userId: session.userId,
      serviceId,
      technicianId: service.technicianId,
      scheduledDate: new Date(scheduledDate),
      address,
      notes,
      totalPrice: service.price,
      status: 'pending',
    }).returning()

    return successResponse(booking, 201)
  } catch (error) {
    console.error('[BOOKINGS_POST]', error)
    return errorResponse('Internal server error', 500)
  }
}
