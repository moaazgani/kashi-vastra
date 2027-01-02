import type { RequestHandler } from 'express'
import { env } from '../config/env.js'

const allowedClientOrigins = new Set([
  env.clientUrl,
  'http://localhost:5173',
])

export function isAllowedClientOrigin(origin: string): boolean {
  return allowedClientOrigins.has(origin)
}

export const requireClientOrigin: RequestHandler = (
  request,
  response,
  next,
) => {
  const origin = request.get('origin')
  if (!origin || !isAllowedClientOrigin(origin)) {
    response.status(403).json({ error: 'Origin not allowed' })
    return
  }

  next()
}
