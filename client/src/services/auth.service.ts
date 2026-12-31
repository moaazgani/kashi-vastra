import { getApiUrl } from './api'
import type {
  AuthCredentials,
  AuthUser,
  RegisterCredentials,
  UserRole,
} from '../types/auth'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isUserRole(value: unknown): value is UserRole {
  return value === 'CUSTOMER' || value === 'ADMIN'
}

function isAuthUser(value: unknown): value is AuthUser {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    isUserRole(value.role)
  )
}

async function readJson(response: Response): Promise<unknown> {
  let data: unknown
  try {
    data = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('The authentication API returned an invalid response.')
    }
    data = null
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === 'string'
        ? data.error
        : `Authentication request failed with status ${response.status}.`
    throw new Error(message)
  }

  return data
}

async function readUser(response: Response): Promise<AuthUser> {
  const data = await readJson(response)
  if (!isRecord(data) || !isAuthUser(data.user)) {
    throw new Error('The authentication API returned an invalid user.')
  }

  return data.user
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(getApiUrl('/api/auth/me'), {
    credentials: 'include',
  })
  if (response.status === 401) {
    return null
  }

  return readUser(response)
}

export async function login(
  credentials: AuthCredentials,
): Promise<AuthUser> {
  const response = await fetch(getApiUrl('/api/auth/login'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  return readUser(response)
}

export async function register(
  credentials: RegisterCredentials,
): Promise<AuthUser> {
  const response = await fetch(getApiUrl('/api/auth/register'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  return readUser(response)
}

export async function logout(): Promise<void> {
  const response = await fetch(getApiUrl('/api/auth/logout'), {
    method: 'POST',
    credentials: 'include',
  })

  if (!response.ok) {
    await readJson(response)
  }
}
