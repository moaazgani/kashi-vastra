import type { CreateOrderInput, DeliveryAddressInput } from '../types/order.js'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  return Object.keys(value).every((key) => keys.includes(key))
}

function readText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const text = value.trim()
  return text.length > 0 && text.length <= maxLength ? text : null
}

function parseDeliveryAddress(value: unknown): DeliveryAddressInput | null {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, [
      'name',
      'phone',
      'address',
      'city',
      'state',
      'pincode',
    ])
  ) {
    return null
  }

  const name = readText(value.name, 150)
  const phone = readText(value.phone, 10)
  const address = readText(value.address, 500)
  const city = readText(value.city, 100)
  const state = readText(value.state, 100)
  const pincode = readText(value.pincode, 6)

  if (
    name === null ||
    phone === null ||
    !/^[6-9]\d{9}$/.test(phone) ||
    address === null ||
    city === null ||
    state === null ||
    pincode === null ||
    !/^[1-9]\d{5}$/.test(pincode)
  ) {
    return null
  }

  return { name, phone, address, city, state, pincode }
}

export function parseCreateOrderInput(
  value: unknown,
): CreateOrderInput | null {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ['items', 'deliveryAddress']) ||
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    value.items.length > 50
  ) {
    return null
  }

  const items: CreateOrderInput['items'] = []
  const productIds = new Set<string>()

  for (const valueItem of value.items) {
    if (
      !isRecord(valueItem) ||
      !hasOnlyKeys(valueItem, ['productId', 'quantity']) ||
      typeof valueItem.productId !== 'string' ||
      valueItem.productId.length > 200 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valueItem.productId) ||
      typeof valueItem.quantity !== 'number' ||
      !Number.isSafeInteger(valueItem.quantity) ||
      valueItem.quantity < 1 ||
      valueItem.quantity > 2_147_483_647 ||
      productIds.has(valueItem.productId)
    ) {
      return null
    }

    productIds.add(valueItem.productId)
    items.push({
      productId: valueItem.productId,
      quantity: valueItem.quantity,
    })
  }

  const deliveryAddress = parseDeliveryAddress(value.deliveryAddress)
  return deliveryAddress === null ? null : { items, deliveryAddress }
}

export function parseOrderUtr(value: unknown): string | null {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ['utr']) ||
    typeof value.utr !== 'string'
  ) {
    return null
  }

  const utr = value.utr.trim().toUpperCase()
  return /^[A-Z0-9]{6,32}$/.test(utr) ? utr : null
}
