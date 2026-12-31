import { createContext } from 'react'
import type {
  AuthCredentials,
  AuthUser,
  RegisterCredentials,
} from '../types/auth'

export interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  sessionError: string | null
  login: (credentials: AuthCredentials) => Promise<AuthUser>
  register: (credentials: RegisterCredentials) => Promise<AuthUser>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
)
