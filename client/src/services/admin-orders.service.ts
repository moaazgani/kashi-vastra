import { getApiUrl } from './api'
import { isRecord } from './response'
import type { AdminOrder } from '../types/order'

function isAdminOrder(value: unknown): value is AdminOrder {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.totalAmount !== 'string' ||
    typeof value.orderStatus !== 'string' ||
    typeof value.paymentStatus !== 'string' ||
    (typeof value.utr !== 'string' && value.utr !== null) ||
    typeof value.createdAt !== 'string' ||
    !isRecord(value.deliveryAddress) ||
    !Array.isArray(value.items)
  ) {
    return false
  }

  const address = value.deliveryAddress
  const validAddress =
    typeof address.name === 'string' &&
    typeof address.phone === 'string' &&
    typeof address.address === 'string' &&
    typeof address.city === 'string' &&
    typeof address.state === 'string' &&
    typeof address.pincode === 'string' &&
    typeof address.country === 'string'

  return (
    validAddress &&
    value.items.every(
      (item: unknown) =>
        isRecord(item) &&
        typeof item.productId === 'string' &&
        typeof item.quantity === 'number' &&
        typeof item.price === 'string' &&
        isRecord(item.product) &&
        typeof item.product.name === 'string' &&
        (typeof item.product.image === 'string' ||
          item.product.image === null),
    )
  )
}

async function readAdminOrder(response: Response): Promise<AdminOrder> {
  let data: unknown
  try {
    data = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('The admin orders API returned an invalid response.')
    }
    data = null
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === 'string'
        ? data.error
        : `Admin order request failed with status ${response.status}.`
    throw new Error(message)
  }

  if (!isAdminOrder(data)) {
    throw new Error('The admin orders API returned an invalid order.')
  }

  return data
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const response = await fetch(getApiUrl('/api/admin/orders'), {
    credentials: 'include',
  })
  let data: unknown
  try {
    data = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('The admin orders API returned an invalid response.')
    }
    data = null
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === 'string'
        ? data.error
        : `Admin order request failed with status ${response.status}.`
    throw new Error(message)
  }
  if (!Array.isArray(data) || !data.every(isAdminOrder)) {
    throw new Error('The admin orders API returned an invalid order list.')
  }

  return data
}

export async function markOrderPaid(orderId: string): Promise<AdminOrder> {
  const response = await fetch(
    getApiUrl(`/api/admin/orders/${encodeURIComponent(orderId)}/confirm`),
    { method: 'PATCH', credentials: 'include' },
  )
  return readAdminOrder(response)
}

export async function cancelOrder(orderId: string): Promise<AdminOrder> {
  const response = await fetch(
    getApiUrl(`/api/admin/orders/${encodeURIComponent(orderId)}/cancel`),
    { method: 'PATCH', credentials: 'include' },
  )
  return readAdminOrder(response)
}
