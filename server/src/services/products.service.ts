import { prisma } from '../config/prisma.js'
import {
  isProductCategory,
  type ProductResponse,
} from '../types/product.js'

function toProductResponse(product: {
  slug: string
  name: string
  price: number
  category: string
  color: string
  image: string
  description: string
  fabric: string
  weave: string
  length: string
  care: string
  badge: string | null
}): ProductResponse {
  if (!isProductCategory(product.category)) {
    throw new Error(`Unknown product category: ${product.category}`)
  }

  return {
    id: product.slug,
    name: product.name,
    price: product.price,
    category: product.category,
    color: product.color,
    image: product.image,
    description: product.description,
    fabric: product.fabric,
    weave: product.weave,
    length: product.length,
    care: product.care,
    ...(product.badge === null ? {} : { badge: product.badge }),
  }
}

const productSelection = {
  slug: true,
  name: true,
  price: true,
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
  category?: ProductResponse['category'],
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
