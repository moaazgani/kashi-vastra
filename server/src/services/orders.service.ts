import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma.js'
import type {
  CreateOrderInput,
  OrderResponse,
} from '../types/order.js'

export const orderSelect = {
  id: true,
  totalAmount: true,
  orderStatus: true,
  paymentStatus: true,
  utr: true,
  shippingName: true,
  shippingPhone: true,
  shippingAddressLine1: true,
  shippingCity: true,
  shippingState: true,
  shippingPostalCode: true,
  shippingCountry: true,
  createdAt: true,
  items: {
    select: {
      productId: true,
      quantity: true,
      price: true,
      product: { select: { slug: true, name: true, image: true } },
    },
  },
} satisfies Prisma.OrderSelect

export type OrderRecord = Prisma.OrderGetPayload<{ select: typeof orderSelect }>

const maxItemPrice = new Prisma.Decimal('99999999.99')
const maxOrderAmount = new Prisma.Decimal('9999999999.99')

export class OrderUnavailableError extends Error {
  constructor(message = 'One or more products are unavailable or out of stock.') {
    super(message)
    this.name = 'OrderUnavailableError'
  }
}

export function mapOrder(order: OrderRecord): OrderResponse {
  return {
    id: order.id,
    totalAmount: order.totalAmount.toFixed(2),
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    utr: order.utr,
    deliveryAddress: {
      name: order.shippingName,
      phone: order.shippingPhone,
      address: order.shippingAddressLine1,
      city: order.shippingCity,
      state: order.shippingState,
      pincode: order.shippingPostalCode,
      country: order.shippingCountry,
    },
    items: order.items.map((item) => ({
      productId: item.product.slug,
      product: { name: item.product.name, image: item.product.image },
      quantity: item.quantity,
      price: item.price.toFixed(2),
    })),
    createdAt: order.createdAt.toISOString(),
  }
}

function isSerializationConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2034'
  )
}

async function createOrderTransaction(
  transaction: Prisma.TransactionClient,
  userId: string,
  input: CreateOrderInput,
): Promise<OrderResponse> {
  const products = await transaction.product.findMany({
    where: {
      slug: { in: input.items.map((item) => item.productId) },
      isActive: true,
    },
    select: {
      id: true,
      slug: true,
      name: true,
      image: true,
      price: true,
      stock: true,
    },
  })
  const productsBySlug = new Map(products.map((product) => [product.slug, product]))
  const lines = input.items.map((item) => {
    const product = productsBySlug.get(item.productId)
    if (
      product === undefined ||
      product.stock < item.quantity ||
      product.price <= 0 ||
      new Prisma.Decimal(product.price).greaterThan(maxItemPrice)
    ) {
      throw new OrderUnavailableError()
    }

    return {
      product,
      quantity: item.quantity,
      price: new Prisma.Decimal(product.price),
    }
  })

  const totalAmount = lines.reduce(
    (total, line) => total.plus(line.price.mul(line.quantity)),
    new Prisma.Decimal(0),
  )
  if (totalAmount.greaterThan(maxOrderAmount)) {
    throw new OrderUnavailableError('The order total exceeds the supported amount.')
  }

  for (const line of lines) {
    const stockUpdate = await transaction.product.updateMany({
      where: {
        id: line.product.id,
        isActive: true,
        stock: { gte: line.quantity },
      },
      data: { stock: { decrement: line.quantity } },
    })
    if (stockUpdate.count !== 1) {
      throw new OrderUnavailableError()
    }
  }

  const order = await transaction.order.create({
    data: {
      userId,
      totalAmount,
      orderStatus: 'PENDING',
      paymentStatus: 'PENDING',
      shippingName: input.deliveryAddress.name,
      shippingPhone: input.deliveryAddress.phone,
      shippingAddressLine1: input.deliveryAddress.address,
      shippingCity: input.deliveryAddress.city,
      shippingState: input.deliveryAddress.state,
      shippingPostalCode: input.deliveryAddress.pincode,
      shippingCountry: 'India',
      items: {
        create: lines.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
          price: line.price,
        })),
      },
    },
    select: orderSelect,
  })

  return mapOrder(order)
}

export async function createOrder(
  userId: string,
  input: CreateOrderInput,
): Promise<OrderResponse> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(
        (transaction) => createOrderTransaction(transaction, userId, input),
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      )
    } catch (error) {
      if (error instanceof OrderUnavailableError) {
        throw error
      }
      if (!isSerializationConflict(error)) {
        throw error
      }
    }
  }

  throw new OrderUnavailableError(
    'Inventory changed while placing the order. Please try again.',
  )
}

export async function getMyOrders(userId: string): Promise<OrderResponse[]> {
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: orderSelect,
  })

  return orders.map(mapOrder)
}

export async function getMyOrder(
  userId: string,
  orderId: string,
): Promise<OrderResponse | null> {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: orderSelect,
  })

  return order === null ? null : mapOrder(order)
}

export type SaveOrderUtrResult =
  | { kind: 'saved'; order: OrderResponse }
  | { kind: 'missing' }
  | { kind: 'not-pending' }

export async function saveOrderUtr(
  userId: string,
  orderId: string,
  utr: string,
): Promise<SaveOrderUtrResult> {
  return prisma.$transaction(async (transaction) => {
    const updated = await transaction.order.updateMany({
      where: {
        id: orderId,
        userId,
        orderStatus: 'PENDING',
        paymentStatus: 'PENDING',
      },
      data: { utr },
    })

    if (updated.count === 0) {
      const existingOrder = await transaction.order.findFirst({
        where: { id: orderId, userId },
        select: { id: true },
      })
      return existingOrder === null
        ? { kind: 'missing' }
        : { kind: 'not-pending' }
    }

    const order = await transaction.order.findFirst({
      where: { id: orderId, userId },
      select: orderSelect,
    })
    if (order === null) {
      throw new Error('Updated order could not be found.')
    }

    return { kind: 'saved', order: mapOrder(order) }
  })
}
