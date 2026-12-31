import type { UserRole } from '@prisma/client'

export interface AuthenticatedUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthCredentials {
  name: string
  email: string
  password: string
}
