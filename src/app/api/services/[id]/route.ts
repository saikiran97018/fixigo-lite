import { NextRequest } from 'next/server'
import { db } from '@/db'
import { services, users, technicianProfiles } from '@/db/schema'
import { serviceSchema } from '@/lib/validations'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse, notFoundResponse } from '@/lib/api'
import { eq } from 'drizzle-orm'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id)
    if (isNaN(id)) return errorResponse('Invalid ID')

    const [row] = await db
      .select({
        id: services.id,
        title: services.title,
        description: services.description,
        category: services.category,
        price: services.price,
        duration: services.duration,
        isAvailable: services.isAvailable,
        createdAt: services.createdAt,
        technician: { id: users.id, name: users.name, email: users.email, phone: users.phone },
        technicianProfile: {
          bio: technicianProfiles.bio,
          rating: technicianProfiles.rating,
          experience: technicianProfiles.experience,
          totalReviews: technicianProfiles.totalReviews,
          isVerified: technicianProfiles.isVerified,
        },
      })
      .from(services)
      .leftJoin(users, eq(services.technicianId, users.id))
      .leftJoin(technicianProfiles, eq(technicianProfiles.userId, users.id))
      .where(eq(services.id, id))
      .limit(1)

    if (!row) return notFoundResponse('Service')
    return successResponse(row)
  } catch (error) {
    console.error('[SERVICE_GET]', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()

    const id = parseInt(params.id)
    if (isNaN(id)) return errorResponse('Invalid ID')

    const [existing] = await db.select().from(services).where(eq(services.id, id)).limit(1)
    if (!existing) return notFoundResponse('Service')
    if (session.role !== 'admin' && existing.technicianId !== session.userId) return forbiddenResponse()

    const body = await req.json()
    const updateData: Record<string, unknown> = { updatedAt: new Date() }

    const parsed = serviceSchema.partial().safeParse(body)
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message)

    if (parsed.data.title !== undefined) updateData.title = parsed.data.title
    if (parsed.data.description !== undefined) updateData.description = parsed.data.description
    if (parsed.data.category !== undefined) updateData.category = parsed.data.category
    if (parsed.data.price !== undefined) updateData.price = parsed.data.price.toString()
    if (parsed.data.duration !== undefined) updateData.duration = parsed.data.duration
    if (body.isAvailable !== undefined) updateData.isAvailable = body.isAvailable

    const [updated] = await db.update(services).set(updateData).where(eq(services.id, id)).returning()
    return successResponse(updated)
  } catch (error) {
    console.error('[SERVICE_PUT]', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()

    const id = parseInt(params.id)
    if (isNaN(id)) return errorResponse('Invalid ID')

    const [existing] = await db.select().from(services).where(eq(services.id, id)).limit(1)
    if (!existing) return notFoundResponse('Service')
    if (session.role !== 'admin' && existing.technicianId !== session.userId) return forbiddenResponse()

    await db.delete(services).where(eq(services.id, id))
    return successResponse({ message: 'Deleted' })
  } catch (error) {
    console.error('[SERVICE_DELETE]', error)
    return errorResponse('Internal server error', 500)
  }
}
