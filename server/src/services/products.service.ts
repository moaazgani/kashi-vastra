import { prisma } from '../config/prisma.js'
import {
  isProductCategory,
  type ProductResponse,
} from '../types/product.js'

export function toProductResponse(product: {
  slug: string
  name: string
  price: number
  stock: number
  createdAt: Date
  category: string | null
  color: string | null
  image: string | null
  description: string | null
  fabric: string | null
  weave: string | null
  length: string | null
  care: string | null
  badge: string | null
}): ProductResponse {
  if (product.category !== null && !isProductCategory(product.category)) {
    throw new Error(`Unknown product category: ${product.category}`)
  }

  return {
    id: product.slug,
    name: product.name,
    price: product.price,
    stock: product.stock,
    createdAt: product.createdAt.toISOString(),
    ...(product.category === null ? {} : { category: product.category }),
    ...(product.color === null ? {} : { color: product.color }),
    ...(product.image === null ? {} : { image: product.image }),
    ...(product.description === null
      ? {}
      : { description: product.description }),
    ...(product.fabric === null ? {} : { fabric: product.fabric }),
    ...(product.weave === null ? {} : { weave: product.weave }),
    ...(product.length === null ? {} : { length: product.length }),
    ...(product.care === null ? {} : { care: product.care }),
    ...(product.badge === null ? {} : { badge: product.badge }),
  }
}

const productSelection = {
  slug: true,
  name: true,
  price: true,
  stock: true,
  createdAt: true,
  category: true,
  color: true,
  image: true,
  description: true,
  fabric: true,
  weave: true,
  length: true,
  care: true,
  badge: true,
} as const

export async function getProducts(
  category?: NonNullable<ProductResponse['category']>,
): Promise<ProductResponse[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true, ...(category === undefined ? {} : { category }) },
    select: productSelection,
  })

  return products.map(toProductResponse)
}

export async function getProductById(
  id: string,
): Promise<ProductResponse | null> {
  const product = await prisma.product.findUnique({
    where: { slug: id, isActive: true },
    select: productSelection,
  })

  return product === null ? null : toProductResponse(product)
}
