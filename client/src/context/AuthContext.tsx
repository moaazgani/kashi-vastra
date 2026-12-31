import { useEffect, useState, type ReactNode } from 'react'
import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from '../services/auth.service'
import type {
  AuthCredentials,
  AuthUser,
  RegisterCredentials,
} from '../types/auth'
import { AuthContext } from './auth-context'

interface AuthProviderProps {
  children: ReactNode
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Authentication failed.'
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setSessionError(errorMessage(error))
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const login = async (credentials: AuthCredentials): Promise<AuthUser> => {
    const authenticatedUser = await loginRequest(credentials)
    setUser(authenticatedUser)
    setSessionError(null)
    return authenticatedUser
  }

  const register = async (
    credentials: RegisterCredentials,
  ): Promise<AuthUser> => {
    const authenticatedUser = await registerRequest(credentials)
    setUser(authenticatedUser)
    setSessionError(null)
    return authenticatedUser
  }

  const logout = async (): Promise<void> => {
    await logoutRequest()
    setUser(null)
    setSessionError(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, sessionError, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}
