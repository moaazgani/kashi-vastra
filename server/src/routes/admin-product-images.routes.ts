import express, { Router } from 'express'
import { uploadProductImage } from '../controllers/admin-product-images.controller.js'
import { requireAuth, requireAdmin } from '../middleware/auth.middleware.js'
import { requireClientOrigin } from '../middleware/require-client-origin.middleware.js'

const adminProductImagesRoutes = Router()

adminProductImagesRoutes.use(requireClientOrigin, requireAuth, requireAdmin)
adminProductImagesRoutes.post(
  '/',
  express.raw({ type: 'image/*', limit: '8mb' }),
  uploadProductImage,
)

export default adminProductImagesRoutes
