import { Router } from 'express'
import {
  createUserOrder,
  getUserOrder,
  listUserOrders,
  saveUserOrderUtr,
} from '../controllers/orders.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { requireClientOrigin } from '../middleware/require-client-origin.middleware.js'

const ordersRoutes = Router()

ordersRoutes.use(requireClientOrigin, requireAuth)
ordersRoutes.post('/', createUserOrder)
ordersRoutes.get('/my', listUserOrders)
ordersRoutes.patch('/:id/utr', saveUserOrderUtr)
ordersRoutes.get('/:id', getUserOrder)

export default ordersRoutes
