export interface DeliveryAddress {
  name: string
  phone: string
  address: string
  city: string
  state: string
  pincode: string
}

export interface PlaceOrderInput {
  items: Array<{
    productId: string
    quantity: number
  }>
  deliveryAddress: DeliveryAddress
}

export interface OrderReceipt {
  id: string
  totalAmount: string
  orderStatus: string
  paymentStatus: string
  utr: string | null
}

export interface OrderLineItem {
  productId: string
  product: {
    name: string
    image: string | null
  }
  quantity: number
  price: string
}

export interface CustomerOrder extends OrderReceipt {
  items: OrderLineItem[]
  createdAt: string
}

export interface AdminOrder extends OrderReceipt {
  deliveryAddress: DeliveryAddress & { country: string }
  items: OrderLineItem[]
  createdAt: string
}
