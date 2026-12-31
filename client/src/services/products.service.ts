import {
  PRODUCT_CATEGORIES,
  type Category,
  type Product,
} from '../types/product'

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
    isProductCategory(value.category) &&
    typeof value.color === 'string' &&
    typeof value.image === 'string' &&
    typeof value.description === 'string' &&
    typeof value.fabric === 'string' &&
    typeof value.weave === 'string' &&
    typeof value.length === 'string' &&
    typeof value.care === 'string' &&
    (value.badge === undefined || typeof value.badge === 'string')
  )
}

function getApiUrl(path: string): URL {
  const baseUrl = import.meta.env.VITE_API_URL
  if (!baseUrl) {
    throw new Error('VITE_API_URL is not configured.')
  }

  return new URL(path, baseUrl)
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
