import type { OrderStatus, PaymentStatus } from '@prisma/client'

export interface DeliveryAddressInput {
  name: string
  phone: string
  address: string
  city: string
  state: string
  pincode: string
}

export interface CreateOrderInput {
  items: Array<{
    productId: string
    quantity: number
  }>
  deliveryAddress: DeliveryAddressInput
}

export interface OrderResponse {
  id: string
  totalAmount: string
  orderStatus: OrderStatus
  paymentStatus: PaymentStatus
  utr: string | null
  deliveryAddress: DeliveryAddressInput & { country: string }
  items: Array<{
    productId: string
    product: {
      name: string
      image: string | null
    }
    quantity: number
    price: string
  }>
  createdAt: string
}
