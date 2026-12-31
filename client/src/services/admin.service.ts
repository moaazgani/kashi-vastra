import { getApiUrl } from './api'
import type { ProductInput, ProductUpdateInput } from '../types/product'

function getErrorMessage(response: Response, body: string): string {
  try {
    const data: unknown = JSON.parse(body)
    if (
      typeof data === 'object' &&
      data !== null &&
      !Array.isArray(data) &&
      'error' in data &&
      typeof data.error === 'string'
    ) {
      return data.error
    }
  } catch {
    return `Admin request failed with status ${response.status}.`
  }

  return `Admin request failed with status ${response.status}.`
}

async function ensureSuccess(response: Response): Promise<void> {
  if (response.ok) {
    return
  }

  const body = await response.text()
  throw new Error(getErrorMessage(response, body))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function createProduct(product: ProductInput): Promise<void> {
  const response = await fetch(getApiUrl('/api/admin/products'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  })

  await ensureSuccess(response)
}

export async function uploadProductImage(file: File): Promise<string> {
  const response = await fetch(getApiUrl('/api/admin/product-images'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': file.type },
    body: file,
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(getErrorMessage(response, body))
  }

  let data: unknown
  try {
    data = await response.json()
  } catch {
    throw new Error('The image upload API returned an invalid response.')
  }

  if (!isRecord(data) || typeof data.url !== 'string') {
    throw new Error('The image upload API returned an invalid response.')
  }

  try {
    const url = new URL(data.url)
    if (url.protocol === 'https:') {
      return url.toString()
    }
  } catch {
    throw new Error('The image upload API returned an invalid image URL.')
  }

  throw new Error('The image upload API returned an invalid image URL.')
}

export async function updateProduct(
  id: string,
  product: ProductUpdateInput,
): Promise<void> {
  const response = await fetch(
    getApiUrl(`/api/admin/products/${encodeURIComponent(id)}`),
    {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    },
  )

  await ensureSuccess(response)
}

export async function deleteProduct(id: string): Promise<void> {
  const response = await fetch(
    getApiUrl(`/api/admin/products/${encodeURIComponent(id)}`),
    { method: 'DELETE', credentials: 'include' },
  )

  await ensureSuccess(response)
}
