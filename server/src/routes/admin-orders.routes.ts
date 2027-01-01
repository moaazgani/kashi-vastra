import { Router } from 'express'
import {
  cancelOrder,
  listOrders,
  markOrderPaid,
} from '../controllers/admin-orders.controller.js'
import { requireAuth, requireAdmin } from '../middleware/auth.middleware.js'
import { requireClientOrigin } from '../middleware/require-client-origin.middleware.js'

const adminOrdersRoutes = Router()

adminOrdersRoutes.use(requireClientOrigin, requireAuth, requireAdmin)
adminOrdersRoutes.get('/', listOrders)
adminOrdersRoutes.patch('/:id/confirm', markOrderPaid)
adminOrdersRoutes.patch('/:id/cancel', cancelOrder)

export default adminOrdersRoutes
