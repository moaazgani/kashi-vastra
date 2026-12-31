import type { AuthCredentials } from '../types/auth.js'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const email = value.trim().toLowerCase()
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return null
  }

  return email
}

function validPassword(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    Array.from(value).length >= 12 &&
    Buffer.byteLength(value, 'utf8') <= 72
  )
}

export function parseRegistrationInput(
  value: unknown,
): AuthCredentials | null {
  if (!isRecord(value)) {
    return null
  }

  const email = normalizeEmail(value.email)
  if (
    typeof value.name !== 'string' ||
    value.name.trim().length === 0 ||
    value.name.trim().length > 100 ||
    email === null ||
    !validPassword(value.password)
  ) {
    return null
  }

  return {
    name: value.name.trim(),
    email,
    password: value.password,
  }
}

export function parseLoginInput(value: unknown): Pick<
  AuthCredentials,
  'email' | 'password'
> | null {
  if (!isRecord(value)) {
    return null
  }

  const email = normalizeEmail(value.email)
  if (email === null || !validPassword(value.password)) {
    return null
  }

  return { email, password: value.password }
}
