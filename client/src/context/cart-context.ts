import { createContext } from 'react'

export interface CartItem {
  productId: string
  quantity: number
}

export interface CartContextValue {
  items: CartItem[]
  itemCount: number
  addItem: (productId: string) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}

export const CartContext = createContext<CartContextValue | undefined>(
  undefined,
)
