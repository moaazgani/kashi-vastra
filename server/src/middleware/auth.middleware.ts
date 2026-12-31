import type { RequestHandler } from 'express'
import {
  AUTH_COOKIE_NAME,
  getAuthenticatedUser,
} from '../services/auth.service.js'
import { prisma } from '../config/prisma.js'

export const requireAuth: RequestHandler = async (
  request,
  response,
  next,
) => {
  const token: unknown = request.cookies?.[AUTH_COOKIE_NAME]
  if (typeof token !== 'string' || token.length === 0) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const user = await getAuthenticatedUser(token)
  if (user === null) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  request.authUser = user
  next()
}

export const requireAdmin: RequestHandler = async (
  request,
  response,
  next,
) => {
  const authenticatedUser = request.authUser
  if (authenticatedUser === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: authenticatedUser.id },
    select: { role: true },
  })
  if (currentUser === null) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  if (currentUser.role !== 'ADMIN') {
    response.status(403).json({ error: 'Admin access required' })
    return
  }

  request.authUser = { ...authenticatedUser, role: currentUser.role }
  next()
}
