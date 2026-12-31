import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma.js'
import type {
  CreateProductInput,
  UpdateProductInput,
} from '../types/admin-product.js'
import type { ProductCategory, ProductResponse } from '../types/product.js'
import { toProductResponse } from './products.service.js'

function isPrismaError(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === code
  )
}

function categorySlug(category: ProductCategory): string {
  return category.toLowerCase().replaceAll(' ', '-')
}

function slugFromName(name: string): string {
  const slug = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  return slug.length > 0 ? slug : 'product'
}

async function uniqueProductSlug(
  transaction: Prisma.TransactionClient,
  name: string,
  excludeProductId?: string,
): Promise<string> {
  const baseSlug = slugFromName(name)

  for (let suffix = 1; ; suffix += 1) {
    const slug = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`
    const existing = await transaction.product.findUnique({
      where: { slug },
      select: { id: true },
    })

    if (existing === null || existing.id === excludeProductId) {
      return slug
    }
  }
}

async function upsertCategory(
  transaction: Prisma.TransactionClient,
  category: ProductCategory,
) {
  return transaction.category.upsert({
    where: { slug: categorySlug(category) },
    update: { name: category },
    create: { name: category, slug: categorySlug(category) },
  })
}

function createData(
  input: CreateProductInput,
  slug: string,
  categoryId: string | null,
) {
  return {
    slug,
    name: input.name,
    price: input.price,
    stock: input.stock,
    category: input.category ?? null,
    categoryId,
    color: input.color ?? null,
    image: input.image ?? null,
    description: input.description ?? null,
    fabric: input.fabric ?? null,
    weave: input.weave ?? null,
    length: input.length ?? null,
    care: input.care ?? null,
    badge: input.badge ?? null,
  }
}

function updateData(input: UpdateProductInput) {
  return {
    ...(input.name === undefined ? {} : { name: input.name }),
    ...(input.price === undefined ? {} : { price: input.price }),
    ...(input.stock === undefined ? {} : { stock: input.stock }),
    ...(input.color === undefined ? {} : { color: input.color }),
    ...(input.image === undefined ? {} : { image: input.image }),
    ...(input.description === undefined
      ? {}
      : { description: input.description }),
    ...(input.fabric === undefined ? {} : { fabric: input.fabric }),
    ...(input.weave === undefined ? {} : { weave: input.weave }),
    ...(input.length === undefined ? {} : { length: input.length }),
    ...(input.care === undefined ? {} : { care: input.care }),
    ...(input.badge === undefined ? {} : { badge: input.badge }),
  }
}

export async function createAdminProduct(
  input: CreateProductInput,
): Promise<ProductResponse> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(async (transaction) => {
        const category =
          input.category == null
            ? null
            : await upsertCategory(transaction, input.category)
        const slug = await uniqueProductSlug(transaction, input.name)
        const product = await transaction.product.create({
          data: createData(input, slug, category?.id ?? null),
        })
        return toProductResponse(product)
      })
    } catch (error) {
      if (!isPrismaError(error, 'P2002') || attempt === 2) {
        throw error
      }
    }
  }

  throw new Error('Unable to generate a unique product slug.')
}

export async function updateAdminProduct(
  id: string,
  input: UpdateProductInput,
): Promise<ProductResponse | null> {
  try {
    return await prisma.$transaction(async (transaction) => {
      const existingProduct = await transaction.product.findUnique({
        where: { slug: id },
      })
      if (existingProduct === null) {
        return null
      }

      const category =
        input.category === undefined
          ? undefined
          : input.category === null
            ? null
            : await upsertCategory(transaction, input.category)
      const slug =
        input.name === undefined
          ? undefined
          : await uniqueProductSlug(
              transaction,
              input.name,
              existingProduct.id,
            )
      const product = await transaction.product.update({
        where: { id: existingProduct.id },
        data: {
          ...updateData(input),
          ...(input.category === undefined
            ? {}
            : {
                category: input.category,
                categoryId: category?.id ?? null,
              }),
          ...(slug === undefined ? {} : { slug }),
        },
      })

      return toProductResponse(product)
    })
  } catch (error) {
    if (isPrismaError(error, 'P2025')) {
      return null
    }
    throw error
  }
}

export async function deleteAdminProduct(
  id: string,
): Promise<'deleted' | 'missing' | 'in-use'> {
  try {
    await prisma.product.delete({ where: { slug: id } })
    return 'deleted'
  } catch (error) {
    if (isPrismaError(error, 'P2025')) {
      return 'missing'
    }
    if (isPrismaError(error, 'P2003')) {
      return 'in-use'
    }
    throw error
  }
}
