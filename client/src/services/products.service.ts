import {
  PRODUCT_CATEGORIES,
  type Category,
  type Product,
} from '../types/product'
import { getApiUrl } from './api'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value)
}

function isProductCategory(value: unknown): value is Category {
  return (
    typeof value === 'string' &&
    PRODUCT_CATEGORIES.some((category) => category === value)
  )
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.price === 'number' &&
    Number.isSafeInteger(value.price) &&
    typeof value.stock === 'number' &&
    Number.isSafeInteger(value.stock) &&
    value.stock >= 0 &&
    typeof value.createdAt === 'string' &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    (value.category === undefined ||
      value.category === null ||
      isProductCategory(value.category)) &&
    (value.color === undefined ||
      value.color === null ||
      typeof value.color === 'string') &&
    (value.image === undefined ||
      value.image === null ||
      typeof value.image === 'string') &&
    (value.description === undefined ||
      value.description === null ||
      typeof value.description === 'string') &&
    (value.fabric === undefined ||
      value.fabric === null ||
      typeof value.fabric === 'string') &&
    (value.weave === undefined ||
      value.weave === null ||
      typeof value.weave === 'string') &&
    (value.length === undefined ||
      value.length === null ||
      typeof value.length === 'string') &&
    (value.care === undefined ||
      value.care === null ||
      typeof value.care === 'string') &&
    (value.badge === undefined ||
      value.badge === null ||
      typeof value.badge === 'string')
  )
}

async function getResponseData(response: Response): Promise<unknown> {
  if (!response.ok) {
    throw new Error(`Product request failed with status ${response.status}.`)
  }

  return response.json()
}

export async function getProducts(category?: Category): Promise<Product[]> {
  const url = getApiUrl('/api/products')
  if (category !== undefined) {
    url.searchParams.set('category', category)
  }

  const response = await fetch(url)
  const data = await getResponseData(response)
  if (!isUnknownArray(data)) {
    throw new Error('The products API returned an invalid response.')
  }

  const products: Product[] = []
  for (const product of data) {
    if (!isProduct(product)) {
      throw new Error('The products API returned an invalid product.')
    }
    products.push(product)
  }

  return products
}

export async function getProductById(id: string): Promise<Product | null> {
  const url = getApiUrl(`/api/products/${encodeURIComponent(id)}`)
  const response = await fetch(url)
  if (response.status === 404) {
    return null
  }

  const data = await getResponseData(response)
  if (!isProduct(data)) {
    throw new Error('The products API returned an invalid product.')
  }

  return data
}
