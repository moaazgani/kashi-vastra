export const PRODUCT_CATEGORIES = [
  'Katan Silk',
  'Bridal',
  'Georgette',
  'Tissue',
  'Kora Organza',
] as const

export type Category = (typeof PRODUCT_CATEGORIES)[number]

export interface Product {
  id: string
  name: string
  price: number
  category: Category
  color: string
  image: string
  description: string
  fabric: string
  weave: string
  length: string
  care: string
  badge?: string
}
