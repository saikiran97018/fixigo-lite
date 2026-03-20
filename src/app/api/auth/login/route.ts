import { NextRequest } from 'next/server'
import { db } from '@/db'
import { users } from '@/db/schema'
import { loginSchema } from '@/lib/validations'
import { comparePassword, signToken, setAuthCookie } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/api'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message)

    const { email, password } = parsed.data
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (!user) return errorResponse('Invalid email or password', 401)
    if (!user.isActive) return errorResponse('Account is deactivated', 401)

    const valid = await comparePassword(password, user.passwordHash)
    if (!valid) return errorResponse('Invalid email or password', 401)

    const token = await signToken({ userId: user.id, email: user.email, role: user.role, name: user.name })
    setAuthCookie(token)

    return successResponse({ user: { id: user.id, name: user.name, email: user.email, role: user.role } })
  } catch (error) {
    console.error('[LOGIN]', error)
    return errorResponse('Internal server error', 500)
  }
}
