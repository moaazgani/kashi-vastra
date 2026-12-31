import type { ParamsDictionary } from 'express-serve-static-core'
import type { Request, Response } from 'express'
import { env } from '../config/env.js'
import {
  AUTH_COOKIE_NAME,
  authenticateCustomer,
  createAuthToken,
  registerCustomer,
} from '../services/auth.service.js'
import {
  parseLoginInput,
  parseRegistrationInput,
} from '../utils/auth-validation.js'

type AuthRequest = Request<ParamsDictionary, unknown, unknown>

function setAuthCookie(
  response: Response,
  token: string,
  expiresAt: number,
): void {
  response.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    expires: new Date(expiresAt * 1000),
  })
}

function clearAuthCookie(response: Response): void {
  response.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  })
}

export async function register(
  request: AuthRequest,
  response: Response,
): Promise<void> {
  const credentials = parseRegistrationInput(request.body)
  if (credentials === null) {
    response.status(400).json({ error: 'Invalid registration details' })
    return
  }

  const user = await registerCustomer(credentials)
  if (user === null) {
    response.status(409).json({ error: 'Email is already registered' })
    return
  }

  const authToken = await createAuthToken(user.id)
  setAuthCookie(response, authToken.token, authToken.expiresAt)
  response.status(201).json({ user })
}

export async function login(
  request: AuthRequest,
  response: Response,
): Promise<void> {
  const credentials = parseLoginInput(request.body)
  if (credentials === null) {
    response.status(400).json({ error: 'Invalid login details' })
    return
  }

  const user = await authenticateCustomer(
    credentials.email,
    credentials.password,
  )
  if (user === null) {
    response.status(401).json({ error: 'Invalid email or password' })
    return
  }

  const authToken = await createAuthToken(user.id)
  setAuthCookie(response, authToken.token, authToken.expiresAt)
  response.status(200).json({ user })
}

export function logout(_request: Request, response: Response): void {
  clearAuthCookie(response)
  response.status(204).end()
}

export function getCurrentUser(
  request: Request,
  response: Response,
): void {
  if (request.authUser === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  response.status(200).json({ user: request.authUser })
}
