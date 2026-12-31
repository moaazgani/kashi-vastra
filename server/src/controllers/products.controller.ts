import type { Request, Response } from 'express'
import {
  getProductById,
  getProducts,
} from '../services/products.service.js'
import {
  isProductCategory,
  type ProductCategory,
} from '../types/product.js'

export async function listProducts(
  request: Request,
  response: Response,
): Promise<void> {
  const queryCategory = request.query.category
  let category: ProductCategory | undefined
  if (queryCategory !== undefined) {
    if (
      typeof queryCategory !== 'string' ||
      !isProductCategory(queryCategory)
    ) {
      response.status(400).json({ error: 'Invalid category' })
      return
    }
    category = queryCategory
  }

  const products = await getProducts(category)
  response.status(200).json(products)
}

export async function getProduct(
  request: Request,
  response: Response,
): Promise<void> {
  const { id } = request.params
  if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    response.status(400).json({ error: 'Invalid product id' })
    return
  }

  const product = await getProductById(id)
  if (product === null) {
    response.status(404).json({ error: 'Product not found' })
    return
  }

  response.status(200).json(product)
}
