import { Router } from 'express'
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from '../controllers/admin-products.controller.js'
import { requireAuth, requireAdmin } from '../middleware/auth.middleware.js'
import { requireClientOrigin } from '../middleware/require-client-origin.middleware.js'

const adminProductsRoutes = Router()

adminProductsRoutes.use(requireClientOrigin, requireAuth, requireAdmin)
adminProductsRoutes.post('/', createProduct)
adminProductsRoutes.patch('/:id', updateProduct)
adminProductsRoutes.delete('/:id', deleteProduct)

export default adminProductsRoutes
