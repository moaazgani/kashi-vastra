import { Prisma, PrismaClient } from '@prisma/client'
import type { ProductCategory } from '../src/types/product.js'

const prisma = new PrismaClient()

const categoryMappings: { legacy: string; current: ProductCategory }[] = [
  { legacy: 'Katan Silk', current: 'Pure katan' },
  { legacy: 'Kora Organza', current: 'Organza(Kora)' },
]

function categorySlug(category: string): string {
  return category.toLowerCase().replaceAll(' ', '-')
}

async function findCategoryRecords(
  transaction: Prisma.TransactionClient,
  name: string,
  slug: string,
) {
  return transaction.category.findMany({
    where: { OR: [{ name }, { slug }] },
  })
}

async function migrateCategory(
  transaction: Prisma.TransactionClient,
  legacyName: string,
  currentName: ProductCategory,
): Promise<void> {
  const legacySlug = categorySlug(legacyName)
  const currentSlug = categorySlug(currentName)
  const currentRecords = await findCategoryRecords(
    transaction,
    currentName,
    currentSlug,
  )

  let currentRecord =
    currentRecords.find((record) => record.name === currentName) ??
    currentRecords[0]

  if (currentRecord !== undefined) {
    for (const duplicate of currentRecords) {
      if (duplicate.id === currentRecord.id) continue
      await transaction.product.updateMany({
        where: { categoryId: duplicate.id },
        data: { category: currentName, categoryId: currentRecord.id },
      })
      await transaction.category.delete({ where: { id: duplicate.id } })
    }

    if (
      currentRecord.name !== currentName ||
      currentRecord.slug !== currentSlug
    ) {
      currentRecord = await transaction.category.update({
        where: { id: currentRecord.id },
        data: { name: currentName, slug: currentSlug },
      })
    }
  }

  const legacyRecords = await findCategoryRecords(
    transaction,
    legacyName,
    legacySlug,
  )

  if (currentRecord === undefined) {
    const legacyRecord =
      legacyRecords.find((record) => record.name === legacyName) ??
      legacyRecords[0]

    if (legacyRecord !== undefined) {
      currentRecord = await transaction.category.update({
        where: { id: legacyRecord.id },
        data: { name: currentName, slug: currentSlug },
      })
      await transaction.product.updateMany({
        where: { categoryId: currentRecord.id },
        data: { category: currentName },
      })
    }
  }

  for (const legacyRecord of legacyRecords) {
    if (legacyRecord.id === currentRecord?.id) continue
    if (currentRecord !== undefined) {
      await transaction.product.updateMany({
        where: { categoryId: legacyRecord.id },
        data: { category: currentName, categoryId: currentRecord.id },
      })
      await transaction.category.delete({ where: { id: legacyRecord.id } })
    }
  }

  await transaction.product.updateMany({
    where: { category: legacyName },
    data: {
      category: currentName,
      categoryId: currentRecord?.id ?? null,
    },
  })
}

async function clearBridalCategory(
  transaction: Prisma.TransactionClient,
): Promise<void> {
  const bridalRecords = await findCategoryRecords(
    transaction,
    'Bridal',
    categorySlug('Bridal'),
  )
  const bridalIds = bridalRecords.map((record) => record.id)

  await transaction.product.updateMany({
    where: {
      OR: [
        { category: 'Bridal' },
        ...(bridalIds.length > 0 ? [{ categoryId: { in: bridalIds } }] : []),
      ],
    },
    data: { category: null, categoryId: null },
  })

  for (const record of bridalRecords) {
    await transaction.category.delete({ where: { id: record.id } })
  }
}

async function main(): Promise<void> {
  try {
    await prisma.$transaction(async (transaction) => {
      for (const mapping of categoryMappings) {
        await migrateCategory(
          transaction,
          mapping.legacy,
          mapping.current,
        )
      }
      await clearBridalCategory(transaction)
    })

    console.log(
      'Category migration complete. Legacy categories were mapped or cleared without deleting products.',
    )
  } catch (error: unknown) {
    console.error('Category migration failed.', error)
    process.exitCode = 1
  } finally {
    await prisma.$disconnect()
  }
}

void main()
