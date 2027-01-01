import type { Request, Response } from 'express'
import {
  createOrder,
  getMyOrder,
  getMyOrders,
  OrderUnavailableError,
  saveOrderUtr,
} from '../services/orders.service.js'
import {
  sendNewOrderNotification,
  sendOrderUtrNotification,
} from '../services/order-notification.service.js'
import {
  parseCreateOrderInput,
  parseOrderUtr,
} from '../utils/order-validation.js'

function isValidOrderId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  )
}

export async function createUserOrder(
  request: Request,
  response: Response,
): Promise<void> {
  const user = request.authUser
  if (user === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const input = parseCreateOrderInput(request.body)
  if (input === null) {
    response.status(400).json({ error: 'Invalid order details or delivery address' })
    return
  }

  try {
    const order = await createOrder(user.id, input)
    void sendNewOrderNotification(order).catch((error: unknown) => {
      console.error(`Admin notification failed for order ${order.id}.`, error)
    })
    response.status(201).json(order)
  } catch (error: unknown) {
    if (error instanceof OrderUnavailableError) {
      response.status(409).json({ error: error.message })
      return
    }
    throw error
  }
}

export async function listUserOrders(
  request: Request,
  response: Response,
): Promise<void> {
  const user = request.authUser
  if (user === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const orders = await getMyOrders(user.id)
  response.status(200).json(orders)
}

export async function getUserOrder(
  request: Request,
  response: Response,
): Promise<void> {
  const user = request.authUser
  if (user === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const { id } = request.params
  if (typeof id !== 'string' || !isValidOrderId(id)) {
    response.status(400).json({ error: 'Invalid order id' })
    return
  }

  const order = await getMyOrder(user.id, id)
  if (order === null) {
    response.status(404).json({ error: 'Order not found' })
    return
  }

  response.status(200).json(order)
}

export async function saveUserOrderUtr(
  request: Request,
  response: Response,
): Promise<void> {
  const user = request.authUser
  if (user === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const { id } = request.params
  if (typeof id !== 'string' || !isValidOrderId(id)) {
    response.status(400).json({ error: 'Invalid order id' })
    return
  }

  const utr = parseOrderUtr(request.body)
  if (utr === null) {
    response.status(400).json({ error: 'Enter a valid UTR.' })
    return
  }

  const result = await saveOrderUtr(user.id, id, utr)
  if (result.kind === 'missing') {
    response.status(404).json({ error: 'Order not found' })
    return
  }
  if (result.kind === 'not-pending') {
    response.status(409).json({ error: 'UTR can only be saved for pending orders.' })
    return
  }

  void sendOrderUtrNotification(result.order).catch((error: unknown) => {
    console.error(`Admin UTR notification failed for order ${result.order.id}.`, error)
  })
  response.status(200).json(result.order)
}
