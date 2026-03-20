import { NextRequest } from 'next/server'
import { db } from '@/db'
import { users } from '@/db/schema'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api'
import { eq } from 'drizzle-orm'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()
    if (session.role !== 'admin') return forbiddenResponse()

    const rows = await db
      .select({ id: users.id, name: users.name, email: users.email, role: users.role, phone: users.phone, isActive: users.isActive, createdAt: users.createdAt })
      .from(users)
      .orderBy(users.createdAt)

    return successResponse(rows)
  } catch (error) {
    console.error('[USERS_GET]', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()
    if (session.role !== 'admin') return forbiddenResponse()

    const { userId, isActive } = await req.json()
    if (!userId || typeof isActive !== 'boolean') return errorResponse('userId and isActive required')

    const [updated] = await db.update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning()

    return successResponse(updated)
  } catch (error) {
    console.error('[USERS_PATCH]', error)
    return errorResponse('Internal server error', 500)
  }
}
