import { getSession } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/api'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return errorResponse('Not authenticated', 401)
    return successResponse({ user: session })
  } catch (error) {
    console.error('[ME]', error)
    return errorResponse('Internal server error', 500)
  }
}
