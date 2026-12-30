import { Link } from 'react-router-dom'
import type { Product } from '../../types/product'

interface ProductCardProps {
  product: Product
}

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      to={`/product/${product.id}`}
      className="group block overflow-hidden rounded-lg border border-[#f2e1ba] bg-white transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94651f]"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f2e1ba]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded bg-[#94651f] px-2.5 py-1 text-xs font-medium text-white">
            {product.badge}
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-3 sm:p-4">
        <p className="text-xs font-medium text-[#94651f]">{product.category}</p>
        <h2 className="line-clamp-2 text-sm font-medium text-[#4b3718] sm:text-base">
          {product.name}
        </h2>
        <p className="text-sm font-semibold text-[#94651f]">
          {priceFormatter.format(product.price)}
        </p>
      </div>
    </Link>
  )
}