export type ProductCategory =
  | 'Katan Silk'
  | 'Bridal'
  | 'Georgette'
  | 'Tissue'
  | 'Kora Organza'

export interface Product {
  id: string
  name: string
  price: number
  category: ProductCategory
  color: string
  image: string
  badge?: string
}
