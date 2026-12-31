import type { RequestHandler } from 'express'
import { env } from '../config/env.js'

export const requireClientOrigin: RequestHandler = (
  request,
  response,
  next,
) => {
  if (request.get('origin') !== env.clientUrl) {
    response.status(403).json({ error: 'Origin not allowed' })
    return
  }

  next()
}
