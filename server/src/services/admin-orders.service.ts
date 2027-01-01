import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma.js'
import type { OrderResponse } from '../types/order.js'
import { mapOrder, orderSelect } from './orders.service.js'

export class AdminOrderNotFoundError extends Error {
  constructor() {
    super('Order not found.')
    this.name = 'AdminOrderNotFoundError'
  }
}

export class AdminOrderConflictError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AdminOrderConflictError'
  }
}

function isSerializationConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2034'
  )
}

async function serializableTransaction<Result>(
  operation: (transaction: Prisma.TransactionClient) => Promise<Result>,
): Promise<Result> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      })
    } catch (error) {
      if (!isSerializationConflict(error)) {
        throw error
      }
    }
  }

  throw new AdminOrderConflictError(
    'Order changed during this action. Please retry.',
  )
}

async function findOrder(
  transaction: Prisma.TransactionClient,
  orderId: string,
) {
  const order = await transaction.order.findUnique({
    where: { id: orderId },
    select: orderSelect,
  })
  if (order === null) {
    throw new AdminOrderNotFoundError()
  }

  return order
}

export async function listAdminOrders(): Promise<OrderResponse[]> {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    select: orderSelect,
  })

  return orders.map(mapOrder)
}

export async function markAdminOrderPaid(
  orderId: string,
): Promise<OrderResponse> {
  return serializableTransaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { id: orderId },
      select: { orderStatus: true, paymentStatus: true, utr: true },
    })
    if (order === null) {
      throw new AdminOrderNotFoundError()
    }
    if (
      order.orderStatus === 'CONFIRMED' &&
      order.paymentStatus === 'PAID'
    ) {
      return mapOrder(await findOrder(transaction, orderId))
    }
    if (
      order.orderStatus !== 'PENDING' ||
      order.paymentStatus !== 'PENDING'
    ) {
      throw new AdminOrderConflictError(
        'Only pending, unpaid orders can be confirmed.',
      )
    }
    if (order.utr === null) {
      throw new AdminOrderConflictError(
        'A UTR must be submitted before confirming payment.',
      )
    }

    const updated = await transaction.order.updateMany({
      where: {
        id: orderId,
        orderStatus: 'PENDING',
        paymentStatus: 'PENDING',
        utr: { not: null },
      },
      data: { orderStatus: 'CONFIRMED', paymentStatus: 'PAID' },
    })
    if (updated.count !== 1) {
      throw new AdminOrderConflictError(
        'Order changed during verification. Please retry.',
      )
    }

    return mapOrder(await findOrder(transaction, orderId))
  })
}

export async function cancelAdminOrder(
  orderId: string,
): Promise<OrderResponse> {
  return serializableTransaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { id: orderId },
      select: {
        orderStatus: true,
        paymentStatus: true,
        items: { select: { productId: true, quantity: true } },
      },
    })
    if (order === null) {
      throw new AdminOrderNotFoundError()
    }
    if (order.orderStatus === 'CANCELLED') {
      return mapOrder(await findOrder(transaction, orderId))
    }

    const updated = await transaction.order.updateMany({
      where: { id: orderId, orderStatus: { not: 'CANCELLED' } },
      data: {
        orderStatus: 'CANCELLED',
        ...(order.paymentStatus === 'PENDING'
          ? { paymentStatus: 'CANCELLED' }
          : {}),
      },
    })
    if (updated.count !== 1) {
      throw new AdminOrderConflictError(
        'Order changed during cancellation. Please retry.',
      )
    }

    for (const item of order.items) {
      await transaction.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      })
    }

    return mapOrder(await findOrder(transaction, orderId))
  })
}
