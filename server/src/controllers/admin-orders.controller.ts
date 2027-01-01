import type { Request, Response } from 'express'
import {
  AdminOrderConflictError,
  AdminOrderNotFoundError,
  cancelAdminOrder,
  listAdminOrders,
  markAdminOrderPaid,
} from '../services/admin-orders.service.js'

function isValidOrderId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  )
}

export async function listOrders(
  _request: Request,
  response: Response,
): Promise<void> {
  response.status(200).json(await listAdminOrders())
}

export async function markOrderPaid(
  request: Request,
  response: Response,
): Promise<void> {
  const { id } = request.params
  if (typeof id !== 'string' || !isValidOrderId(id)) {
    response.status(400).json({ error: 'Invalid order id' })
    return
  }

  try {
    response.status(200).json(await markAdminOrderPaid(id))
  } catch (error: unknown) {
    if (error instanceof AdminOrderNotFoundError) {
      response.status(404).json({ error: 'Order not found' })
      return
    }
    if (error instanceof AdminOrderConflictError) {
      response.status(409).json({ error: error.message })
      return
    }
    throw error
  }
}

export async function cancelOrder(
  request: Request,
  response: Response,
): Promise<void> {
  const { id } = request.params
  if (typeof id !== 'string' || !isValidOrderId(id)) {
    response.status(400).json({ error: 'Invalid order id' })
    return
  }

  try {
    response.status(200).json(await cancelAdminOrder(id))
  } catch (error: unknown) {
    if (error instanceof AdminOrderNotFoundError) {
      response.status(404).json({ error: 'Order not found' })
      return
    }
    if (error instanceof AdminOrderConflictError) {
      response.status(409).json({ error: error.message })
      return
    }
    throw error
  }
}
