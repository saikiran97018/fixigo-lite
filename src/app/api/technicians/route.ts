import { NextRequest } from 'next/server'
import { db } from '@/db'
import { technicianProfiles, users } from '@/db/schema'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api'
import { eq } from 'drizzle-orm'

export async function GET() {
  try {
    const rows = await db
      .select({
        id: users.id, name: users.name, email: users.email, phone: users.phone,
        profile: { bio: technicianProfiles.bio, experience: technicianProfiles.experience, rating: technicianProfiles.rating, totalReviews: technicianProfiles.totalReviews, isVerified: technicianProfiles.isVerified },
      })
      .from(users)
      .leftJoin(technicianProfiles, eq(technicianProfiles.userId, users.id))
      .where(eq(users.role, 'technician'))

    return successResponse(rows)
  } catch (error) {
    console.error('[TECHNICIANS_GET]', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()
    if (session.role !== 'technician') return forbiddenResponse()

    const { bio, experience } = await req.json()
    const [profile] = await db.update(technicianProfiles)
      .set({ bio, experience: parseInt(experience) || 0 })
      .where(eq(technicianProfiles.userId, session.userId))
      .returning()

    return successResponse(profile)
  } catch (error) {
    console.error('[TECHNICIAN_PUT]', error)
    return errorResponse('Internal server error', 500)
  }
}
