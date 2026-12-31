import type { ParamsDictionary } from 'express-serve-static-core'
import type { Request, Response } from 'express'
import {
  createAdminProduct,
  deleteAdminProduct,
  updateAdminProduct,
} from '../services/admin-products.service.js'
import {
  parseCreateProductInput,
  parseUpdateProductInput,
} from '../utils/admin-product-validation.js'

type ProductRequest = Request<ParamsDictionary, unknown, unknown>

function isValidProductId(id: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)
}

export async function createProduct(
  request: ProductRequest,
  response: Response,
): Promise<void> {
  const input = parseCreateProductInput(request.body)
  if (input === null) {
    response.status(400).json({ error: 'Invalid product details' })
    return
  }

  const product = await createAdminProduct(input)
  response.status(201).json(product)
}

export async function updateProduct(
  request: ProductRequest,
  response: Response,
): Promise<void> {
  const { id } = request.params
  if (typeof id !== 'string' || !isValidProductId(id)) {
    response.status(400).json({ error: 'Invalid product id' })
    return
  }

  const input = parseUpdateProductInput(request.body)
  if (input === null) {
    response.status(400).json({ error: 'Invalid product details' })
    return
  }

  const product = await updateAdminProduct(id, input)
  if (product === null) {
    response.status(404).json({ error: 'Product not found' })
    return
  }

  response.status(200).json(product)
}

export async function deleteProduct(
  request: ProductRequest,
  response: Response,
): Promise<void> {
  const { id } = request.params
  if (typeof id !== 'string' || !isValidProductId(id)) {
    response.status(400).json({ error: 'Invalid product id' })
    return
  }

  const result = await deleteAdminProduct(id)
  if (result === 'missing') {
    response.status(404).json({ error: 'Product not found' })
    return
  }
  if (result === 'in-use') {
    response.status(409).json({ error: 'Product has existing order items' })
    return
  }

  response.status(204).end()
}
