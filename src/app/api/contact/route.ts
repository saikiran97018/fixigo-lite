import { NextRequest } from 'next/server'
import { db } from '@/db'
import { contactMessages } from '@/db/schema'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/api'
import { eq, desc } from 'drizzle-orm'
import { z } from 'zod'

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  subject: z.string().min(1, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

// POST /api/contact — anyone can submit
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = contactSchema.safeParse(body)
    if (!parsed.success) return errorResponse(parsed.error.errors[0].message)

    const { name, email, phone, subject, message } = parsed.data

    const [msg] = await db
      .insert(contactMessages)
      .values({ name, email, phone, subject, message })
      .returning()

    return successResponse({ id: msg.id }, 201)
  } catch (error) {
    console.error('[CONTACT_POST]', error)
    return errorResponse('Internal server error', 500)
  }
}

// GET /api/contact — admin only, list all messages
export async function GET() {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()
    if (session.role !== 'admin') return forbiddenResponse()

    const msgs = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt))

    return successResponse(msgs)
  } catch (error) {
    console.error('[CONTACT_GET]', error)
    return errorResponse('Internal server error', 500)
  }
}

// PATCH /api/contact — admin marks message as read
export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return unauthorizedResponse()
    if (session.role !== 'admin') return forbiddenResponse()

    const { id } = await req.json()
    if (!id) return errorResponse('Message ID is required')

    const [updated] = await db
      .update(contactMessages)
      .set({ isRead: true })
      .where(eq(contactMessages.id, id))
      .returning()

    return successResponse(updated)
  } catch (error) {
    console.error('[CONTACT_PATCH]', error)
    return errorResponse('Internal server error', 500)
  }
}
