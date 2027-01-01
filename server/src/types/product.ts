export const PRODUCT_CATEGORIES = [
  'Mashru katan',
  'Organza(Kora)',
  'Tissue',
  'Pure katan',
  'Georgette',
  'Shattir',
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export interface ProductResponse {
  id: string
  name: string
  price: number
  stock: number
  createdAt: string
  category?: ProductCategory
  color?: string
  image?: string
  description?: string
  fabric?: string
  weave?: string
  length?: string
  care?: string
  badge?: string
}

export function isProductCategory(value: string): value is ProductCategory {
  return PRODUCT_CATEGORIES.some((category) => category === value)
}
