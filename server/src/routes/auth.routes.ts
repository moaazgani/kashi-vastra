import { Router } from 'express'
import {
  getCurrentUser,
  login,
  logout,
  register,
} from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { authRateLimit } from '../middleware/auth-rate-limit.middleware.js'

const authRoutes = Router()

authRoutes.post('/register', authRateLimit, register)
authRoutes.post('/login', authRateLimit, login)
authRoutes.post('/logout', logout)
authRoutes.get('/me', requireAuth, getCurrentUser)

export default authRoutes
