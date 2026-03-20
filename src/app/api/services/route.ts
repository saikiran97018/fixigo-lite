import { NextRequest } from 'next/server'
import { db } from '@/db'
import { services, users, technicianProfiles } from '@/db/schema'
import { serviceSchema } from '@/lib/validations'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api'
import { eq, ilike, and } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')

    const conditions: ReturnType<typeof eq>[] = [eq(services.isAvailable, true)]
    if (category) conditions.push(eq(services.category, category as 'electrician' | 'plumber' | 'appliance_repair' | 'carpenter' | 'painter' | 'cleaner'))
    if (search) conditions.push(ilike(services.title, `%${search}%`))

    const rows = await db
      .select({
        id: services.id,
        title: services.title,
        description: services.description,
        category: services.category,
        price: services.price,
        duration: services.duration,
        isAvailable: services.isAvailable,
        createdAt: services.createdAt,
        technician: { id: users.id, name: users.name, email: users.email },
        technicianProfile: {
          rating: technicianProfiles.rating,
          experience: technicianProfiles.experience,
          isVerified: technicianProfiles.isVerified,
        },
      })
      .from(services)
      .leftJoin(users, eq(services.technicianId, users.id))
      .leftJoin(technicianProfiles, eq(technicianProfiles.userId, users.id))
      .where(conditions.length > 1 ? and(...conditions) : conditions[0])
      .orderBy(services.createdAt)

    return successResponse(rows)
  } catch (error) {
    console.error('[SERVICES_GET]', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()
    if (session.role !== 'technician' && session.role !== 'admin') return forbiddenResponse()

    const body = await req.json()
    const parsed = serviceSchema.safeParse(body)
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message)

    const { title, description, category, price, duration } = parsed.data
    const [service] = await db
      .insert(services)
      .values({ technicianId: session.userId, title, description, category, price: price.toString(), duration })
      .returning()

    return successResponse(service, 201)
  } catch (error) {
    console.error('[SERVICES_POST]', error)
    return errorResponse('Internal server error', 500)
  }
}
