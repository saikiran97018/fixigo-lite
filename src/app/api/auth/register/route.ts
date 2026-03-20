import { NextRequest } from 'next/server'
import { db } from '@/db'
import { users, technicianProfiles } from '@/db/schema'
import { registerSchema } from '@/lib/validations'
import { hashPassword, signToken, setAuthCookie } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/api'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message)

    const { name, email, password, role, phone } = parsed.data
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (existing.length > 0) return errorResponse('Email already registered')

    const passwordHash = await hashPassword(password)
    const [user] = await db.insert(users).values({ name, email, passwordHash, role, phone }).returning()

    if (role === 'technician') {
      await db.insert(technicianProfiles).values({ userId: user.id })
    }

    const token = await signToken({ userId: user.id, email: user.email, role: user.role, name: user.name })
    setAuthCookie(token)

    return successResponse({ user: { id: user.id, name: user.name, email: user.email, role: user.role } }, 201)
  } catch (error) {
    console.error('[REGISTER]', error)
    return errorResponse('Internal server error', 500)
  }
}
