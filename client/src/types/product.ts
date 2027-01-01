export const PRODUCT_CATEGORIES = [
  'Mashru katan',
  'Organza(Kora)',
  'Tissue',
  'Pure katan',
  'Georgette',
  'Shattir',
] as const

export type Category = (typeof PRODUCT_CATEGORIES)[number]

export interface Product {
  id: string
  name: string
  price: number
  stock: number
  createdAt: string
  category?: Category
  color?: string
  image?: string
  description?: string
  fabric?: string
  weave?: string
  length?: string
  care?: string
  badge?: string
}

export interface ProductInput {
  name: string
  price: number
  stock: number
  category?: Category | null
  color?: string | null
  image?: string | null
  description?: string | null
  fabric?: string | null
  weave?: string | null
  length?: string | null
  care?: string | null
  badge?: string | null
}

export type ProductUpdateInput = Partial<ProductInput>
