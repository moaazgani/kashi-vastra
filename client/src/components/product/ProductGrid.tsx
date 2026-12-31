import type { Product } from '../../types/product'
import ProductCard from './ProductCard'

interface ProductGridProps {
  products: Product[]
  loading?: boolean
  error?: string | null
  quickAdd?: boolean
  cardVariant?: 'default' | 'featured'
  gridClassName?: string
}

export default function ProductGrid({
  products,
  loading = false,
  error = null,
  quickAdd = false,
  cardVariant = 'default',
  gridClassName = '',
}: ProductGridProps) {
  if (loading) {
    return (
      <p className="py-12 text-center text-[var(--gold)]" role="status">
        Loading sarees...
      </p>
    )
  }

  if (error !== null) {
    return (
      <p className="py-12 text-center text-[var(--gold)]" role="alert">
        Unable to load sarees: {error}
      </p>
    )
  }

  if (products.length === 0) {
    return (
      <p className="py-12 text-center text-[var(--gold)]" role="status">
        No products are available right now.
      </p>
    )
  }

  return (
    <div className={`grid ${gridClassName || 'grid-cols-2 gap-4 lg:grid-cols-4'}`}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          quickAdd={quickAdd}
          variant={cardVariant}
        />
      ))}
    </div>
  )
}