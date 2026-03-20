import { NextResponse } from 'next/server'

export const successResponse = <T>(data: T, status = 200) =>
  NextResponse.json({ success: true, data }, { status })

export const errorResponse = (message: string, status = 400) =>
  NextResponse.json({ success: false, error: message }, { status })

export const unauthorizedResponse = () => errorResponse('Unauthorized', 401)
export const forbiddenResponse = () => errorResponse('Forbidden', 403)
export const notFoundResponse = (r = 'Resource') => errorResponse(`${r} not found`, 404)
