import { useEffect, useState, type ReactNode } from 'react'
import { CartContext, type CartItem } from './cart-context'

interface CartProviderProps {
  children: ReactNode
}

const CART_STORAGE_KEY = 'kashi-vastra-cart'

function isCartItem(value: unknown): value is CartItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'productId' in value &&
    typeof value.productId === 'string' &&
    value.productId.trim().length > 0 &&
    'quantity' in value &&
    typeof value.quantity === 'number' &&
    Number.isSafeInteger(value.quantity) &&
    value.quantity > 0
  )
}

function readCartItems(): CartItem[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const savedCart = window.localStorage.getItem(CART_STORAGE_KEY)
    if (savedCart === null) {
      return []
    }

    const parsedCart: unknown = JSON.parse(savedCart)
    if (!Array.isArray(parsedCart)) {
      console.warn('Ignoring invalid cart data: expected an array.')
      return []
    }

    const savedItems: unknown[] = parsedCart
    const validItems = savedItems.filter(isCartItem)
    if (validItems.length !== savedItems.length) {
      console.warn('Ignoring invalid items saved in the cart.')
    }

    const quantitiesByProduct = new Map<string, number>()
    for (const item of validItems) {
      const currentQuantity = quantitiesByProduct.get(item.productId) ?? 0
      quantitiesByProduct.set(
        item.productId,
        Math.min(Number.MAX_SAFE_INTEGER, currentQuantity + item.quantity),
      )
    }

    return Array.from(quantitiesByProduct, ([productId, quantity]) => ({
      productId,
      quantity,
    }))
  } catch (error) {
    console.warn('Could not read saved cart data.', error)
    return []
  }
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>(readCartItems)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(
          items.map(({ productId, quantity }) => ({ productId, quantity })),
        ),
      )
    } catch (error) {
      console.error('Could not save cart data.', error)
    }
  }, [items])

  const addItem = (productId: string) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.productId === productId,
      )

      if (!existingItem) {
        return [...currentItems, { productId, quantity: 1 }]
      }

      if (existingItem.quantity === Number.MAX_SAFE_INTEGER) {
        return currentItems
      }

      return currentItems.map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      )
    })
  }

  const removeItem = (productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.productId !== productId),
    )
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (!Number.isSafeInteger(quantity)) {
      return
    }

    if (quantity <= 0) {
      removeItem(productId)
      return
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const itemCount = items.reduce(
    (count, item) =>
      Math.min(Number.MAX_SAFE_INTEGER, count + item.quantity),
    0,
  )

  return (
    <CartContext.Provider
      value={{ items, itemCount, addItem, removeItem, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  )
}