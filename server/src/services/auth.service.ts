import { Prisma } from '@prisma/client'
import { compare, hash } from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { prisma } from '../config/prisma.js'
import { env } from '../config/env.js'
import type {
  AuthCredentials,
  AuthenticatedUser,
} from '../types/auth.js'

export const AUTH_COOKIE_NAME = 'kashi_vastra_auth'
export const AUTH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60

const passwordCost = 12
const jwtSecret = new TextEncoder().encode(env.jwtSecret)
const publicUserSelection = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const

function isUniqueConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  )
}

function toAuthenticatedUser(user: AuthenticatedUser): AuthenticatedUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export async function registerCustomer(
  credentials: AuthCredentials,
): Promise<AuthenticatedUser | null> {
  const existingUser = await prisma.user.findUnique({
    where: { email: credentials.email },
    select: { id: true },
  })
  if (existingUser !== null) {
    return null
  }

  const passwordHash = await hash(credentials.password, passwordCost)
  try {
    const user = await prisma.user.create({
      data: {
        name: credentials.name,
        email: credentials.email,
        passwordHash,
        role: 'CUSTOMER',
      },
      select: publicUserSelection,
    })
    return toAuthenticatedUser(user)
  } catch (error) {
    if (isUniqueConflict(error)) {
      return null
    }
    throw error
  }
}

export async function authenticateCustomer(
  email: string,
  password: string,
): Promise<AuthenticatedUser | null> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      ...publicUserSelection,
      passwordHash: true,
    },
  })
  if (user === null || !(await compare(password, user.passwordHash))) {
    return null
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export async function createAdminUser(
  credentials: AuthCredentials,
): Promise<AuthenticatedUser> {
  const existingUser = await prisma.user.findUnique({
    where: { email: credentials.email },
    select: { id: true },
  })
  if (existingUser !== null) {
    throw new Error('An account already uses the configured admin email.')
  }

  const passwordHash = await hash(credentials.password, passwordCost)
  try {
    const user = await prisma.user.create({
      data: {
        name: credentials.name,
        email: credentials.email,
        passwordHash,
        role: 'ADMIN',
      },
      select: publicUserSelection,
    })
    return toAuthenticatedUser(user)
  } catch (error) {
    if (isUniqueConflict(error)) {
      throw new Error('An account already uses the configured admin email.')
    }
    throw error
  }
}

export async function createAuthToken(
  userId: string,
): Promise<{ token: string; expiresAt: number }> {
  const expiresAt = Math.floor(Date.now() / 1000) + AUTH_TOKEN_TTL_SECONDS
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(jwtSecret)

  return { token, expiresAt }
}

export async function getAuthenticatedUser(
  token: string,
): Promise<AuthenticatedUser | null> {
  let userId: string
  try {
    const { payload } = await jwtVerify(token, jwtSecret, {
      algorithms: ['HS256'],
    })
    if (typeof payload.sub !== 'string') {
      return null
    }
    userId = payload.sub
  } catch {
    return null
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelection,
  })

  return user === null ? null : toAuthenticatedUser(user)
}
