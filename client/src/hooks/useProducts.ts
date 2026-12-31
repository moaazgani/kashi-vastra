import { useEffect, useState } from 'react'
import {
  getProductById,
  getProducts,
} from '../services/products.service'
import type { Category, Product } from '../types/product'

interface ProductListState {
  key: string
  products: Product[]
  loading: boolean
  error: string | null
}

interface ProductState {
  key: string
  product: Product | null
  loading: boolean
  error: string | null
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load products.'
}

export function useProducts(
  category?: Category,
  enabled = true,
): ProductListState & { retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const key = `${enabled}:${category ?? ''}:${attempt}`
  const [state, setState] = useState<ProductListState>(() => ({
    key,
    products: [],
    loading: enabled,
    error: null,
  }))

  useEffect(() => {
    if (!enabled) {
      return
    }

    let active = true

    getProducts(category)
      .then((products) => {
        if (active) {
          setState({ key, products, loading: false, error: null })
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key,
            products: [],
            loading: false,
            error: errorMessage(error),
          })
        }
      })

    return () => {
      active = false
    }
  }, [attempt, category, enabled, key])

  const currentState =
    state.key === key
      ? state
      : { key, products: [], loading: enabled, error: null }

  return { ...currentState, retry: () => setAttempt((value) => value + 1) }
}

export function useProduct(
  id: string | undefined,
): ProductState & { retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const key = `${id ?? ''}:${attempt}`
  const [state, setState] = useState<ProductState>(() => ({
    key,
    product: null,
    loading: id !== undefined,
    error: null,
  }))

  useEffect(() => {
    if (id === undefined) {
      return
    }

    let active = true

    getProductById(id)
      .then((product) => {
        if (active) {
          setState({ key, product, loading: false, error: null })
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key,
            product: null,
            loading: false,
            error: errorMessage(error),
          })
        }
      })

    return () => {
      active = false
    }
  }, [id, key])

  const currentState =
    state.key === key
      ? state
      : { key, product: null, loading: id !== undefined, error: null }

  return { ...currentState, retry: () => setAttempt((value) => value + 1) }
}
