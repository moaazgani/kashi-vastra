import { getApiUrl } from './api'
import { isRecord } from './response'
import type {
  CustomerOrder,
  OrderReceipt,
  PlaceOrderInput,
} from '../types/order'

function isOrderReceipt(value: unknown): value is OrderReceipt {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.totalAmount === 'string' &&
    typeof value.orderStatus === 'string' &&
    typeof value.paymentStatus === 'string' &&
    (typeof value.utr === 'string' || value.utr === null)
  )
}

function isCustomerOrder(value: unknown): value is CustomerOrder {
  return (
    isOrderReceipt(value) &&
    isRecord(value) &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    Array.isArray(value.items) &&
    value.items.every(
      (item: unknown) =>
        isRecord(item) &&
        typeof item.productId === 'string' &&
        typeof item.quantity === 'number' &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        typeof item.price === 'string' &&
        isRecord(item.product) &&
        typeof item.product.name === 'string' &&
        (typeof item.product.image === 'string' ||
          item.product.image === null),
    )
  )
}

async function readResponseData(response: Response): Promise<unknown> {
  let data: unknown
  try {
    data = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('The orders API returned an invalid response.')
    }
    data = null
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === 'string'
        ? data.error
        : `Order request failed with status ${response.status}.`
    throw new Error(message)
  }

  return data
}

async function readOrderResponse(response: Response): Promise<OrderReceipt> {
  const data = await readResponseData(response)
  if (!isOrderReceipt(data)) {
    throw new Error('The orders API returned an invalid order.')
  }

  return data
}

export async function getMyOrders(): Promise<CustomerOrder[]> {
  const response = await fetch(getApiUrl('/api/orders/my'), {
    credentials: 'include',
  })
  const data = await readResponseData(response)

  if (!Array.isArray(data) || !data.every(isCustomerOrder)) {
    throw new Error('The orders API returned an invalid order list.')
  }

  return data
}

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<OrderReceipt> {
  const response = await fetch(getApiUrl('/api/orders'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  return readOrderResponse(response)
}

export async function getOrder(orderId: string): Promise<OrderReceipt> {
  const response = await fetch(
    getApiUrl(`/api/orders/${encodeURIComponent(orderId)}`),
    { credentials: 'include' },
  )

  return readOrderResponse(response)
}

export async function submitOrderUtr(
  orderId: string,
  utr: string,
): Promise<OrderReceipt> {
  const response = await fetch(
    getApiUrl(`/api/orders/${encodeURIComponent(orderId)}/utr`),
    {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ utr }),
    },
  )

  return readOrderResponse(response)
}
