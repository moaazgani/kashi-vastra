import { PrismaClient } from '@prisma/client'
import type { ProductCategory } from '../src/types/product.js'

const prisma = new PrismaClient()

interface SeedProduct {
  id: string
  name: string
  price: number
  category?: ProductCategory
  color?: string
  image?: string
  description?: string
  fabric?: string
  weave?: string
  length?: string
  care?: string
  badge?: string
  stock?: number
}

const products: SeedProduct[] = [
  {
    id: 'katan-silk-ruby',
    name: 'Ruby Katan Silk Saree',
    price: 18999,
    category: 'Katan Silk',
    color: 'Ruby red',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Ruby+Katan+Silk',
    description:
      'A luminous ruby drape with a rich gold border, made for celebrations and treasured occasions.',
    fabric: 'Pure Katan silk',
    weave: 'Handwoven zari buti with a traditional brocade border',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Store folded in a breathable cloth.',
    badge: 'Bestseller',
  },
  {
    id: 'katan-silk-emerald',
    name: 'Emerald Buti Katan Saree',
    price: 17499,
    category: 'Katan Silk',
    color: 'Emerald green',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Emerald+Katan+Silk',
    description:
      'An elegant emerald saree with delicate woven motifs and a classic finish for festive wear.',
    fabric: 'Pure Katan silk',
    weave: 'Handwoven small zari butis with a floral border',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Keep away from direct sunlight.',
  },
  {
    id: 'bridal-red-gold',
    name: 'Rani Red Bridal Brocade Saree',
    price: 32999,
    category: 'Bridal',
    color: 'Rani red',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Red+Bridal+Brocade',
    description:
      'A celebratory rani-red bridal drape with intricate gold motifs and a statement brocade border.',
    fabric: 'Pure silk with zari work',
    weave: 'Handwoven meenakari brocade',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Wrap zari in soft muslin for storage.',
    badge: 'Wedding edit',
  },
  {
    id: 'bridal-maroon',
    name: 'Maroon Zari Bridal Saree',
    price: 35999,
    category: 'Bridal',
    color: 'Maroon',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Maroon+Bridal+Saree',
    description:
      'Deep maroon silk and traditional gold zari bring a graceful, heirloom feel to this bridal saree.',
    fabric: 'Pure silk',
    weave: 'Handwoven zari jaal with a broad brocade border',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Store in a cool, dry place.',
  },
  {
    id: 'georgette-blush',
    name: 'Blush Floral Georgette Saree',
    price: 8499,
    category: 'Georgette',
    color: 'Blush pink',
    image: 'https://placehold.co/600x800/F2E1BA/94651F?text=Blush+Georgette',
    description:
      'A light blush-pink drape with soft floral detailing, suited to daytime gatherings and celebrations.',
    fabric: 'Georgette',
    weave: 'Lightweight floral woven pattern',
    length: '6.3 metres including blouse piece',
    care: 'Gentle dry clean recommended. Do not wring.',
  },
  {
    id: 'georgette-indigo',
    name: 'Indigo Jaal Georgette Saree',
    price: 9299,
    category: 'Georgette',
    color: 'Indigo',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Indigo+Georgette',
    description:
      'An easy-flowing indigo saree with an all-over jaal motif and understated zari accents.',
    fabric: 'Georgette',
    weave: 'Woven jaal pattern with zari detailing',
    length: '6.3 metres including blouse piece',
    care: 'Gentle dry clean recommended. Store folded.',
    badge: 'New',
  },
  {
    id: 'tissue-champagne',
    name: 'Champagne Gold Tissue Saree',
    price: 14999,
    category: 'Tissue',
    color: 'Champagne gold',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Champagne+Tissue',
    description:
      'A softly shimmering champagne-gold saree with a refined border for evening festivities.',
    fabric: 'Silk tissue',
    weave: 'Handwoven metallic tissue with a zari border',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Fold carefully to protect the tissue weave.',
  },
  {
    id: 'tissue-rose',
    name: 'Rose Gold Tissue Saree',
    price: 15999,
    category: 'Tissue',
    color: 'Rose gold',
    image: 'https://placehold.co/600x800/F2E1BA/94651F?text=Rose+Gold+Tissue',
    description:
      'Rose-gold tones and a delicate sheen give this tissue saree a light, celebratory look.',
    fabric: 'Silk tissue',
    weave: 'Woven tissue with floral zari motifs',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Avoid snagging and store in soft muslin.',
  },
  {
    id: 'kora-organza-lavender',
    name: 'Lavender Kora Organza Saree',
    price: 11999,
    category: 'Kora Organza',
    color: 'Lavender',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Lavender+Kora+Organza',
    description:
      'Airy lavender organza with subtle woven accents creates a graceful drape for special occasions.',
    fabric: 'Kora organza',
    weave: 'Light zari buti with a fine woven border',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Store flat or loosely folded.',
  },
  {
    id: 'kora-organza-yellow',
    name: 'Sunshine Kora Organza Saree',
    price: 12499,
    category: 'Kora Organza',
    color: 'Sunshine yellow',
    image:
      'https://placehold.co/600x800/F2E1BA/94651F?text=Yellow+Kora+Organza',
    description:
      'A bright sunshine-yellow organza saree finished with delicate motifs for festive daytime wear.',
    fabric: 'Kora organza',
    weave: 'Handwoven floral motifs with a zari edge',
    length: '6.3 metres including blouse piece',
    care: 'Dry clean only. Keep away from rough surfaces.',
    badge: 'New',
  },
]

function categorySlug(category: string): string {
  return category.toLowerCase().replaceAll(' ', '-')
}

async function seedProducts(): Promise<void> {
  for (const product of products) {
    const category =
      product.category === undefined
        ? null
        : await prisma.category.upsert({
            where: { slug: categorySlug(product.category) },
            update: { name: product.category },
            create: {
              name: product.category,
              slug: categorySlug(product.category),
            },
          })

    await prisma.product.upsert({
      where: { slug: product.id },
      update: {
        name: product.name,
        description: product.description ?? null,
        price: product.price,
        category: product.category ?? null,
        color: product.color ?? null,
        image: product.image ?? null,
        fabric: product.fabric ?? null,
        weave: product.weave ?? null,
        length: product.length ?? null,
        care: product.care ?? null,
        badge: product.badge ?? null,
        ...(product.stock === undefined ? {} : { stock: product.stock }),
        isActive: true,
        categoryId: category?.id ?? null,
      },
      create: {
        slug: product.id,
        name: product.name,
        description: product.description ?? null,
        price: product.price,
        category: product.category ?? null,
        color: product.color ?? null,
        image: product.image ?? null,
        fabric: product.fabric ?? null,
        weave: product.weave ?? null,
        length: product.length ?? null,
        care: product.care ?? null,
        badge: product.badge ?? null,
        stock: product.stock,
        categoryId: category?.id ?? null,
      },
    })
  }
}

seedProducts()
  .catch((error: unknown) => {
    console.error('Product seed failed.', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
