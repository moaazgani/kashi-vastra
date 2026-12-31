import type { ProductCategory } from './product.js'

export interface OptionalProductFields {
  stock?: number
  category?: ProductCategory | null
  color?: string | null
  image?: string | null
  description?: string | null
  fabric?: string | null
  weave?: string | null
  length?: string | null
  care?: string | null
  badge?: string | null
}

export interface CreateProductInput extends OptionalProductFields {
  name: string
  price: number
}

export type UpdateProductInput = Partial<CreateProductInput>
