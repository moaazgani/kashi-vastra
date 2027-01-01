import { Router } from 'express'
import {
  readProfileAddress,
  updateProfileAddress,
} from '../controllers/profile.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

const profileRoutes = Router()

profileRoutes.get('/address', requireAuth, readProfileAddress)
profileRoutes.put('/address', requireAuth, updateProfileAddress)

export default profileRoutes
