import { Link } from 'react-router-dom'
import useCart from '../../hooks/useCart'
import ProductImage from './ProductImage'
import type { Product } from '../../types/product'

interface ProductCardProps {
  product: Product
  quickAdd?: boolean
  variant?: 'default' | 'featured'
}

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export default function ProductCard({
  product,
  quickAdd = false,
  variant = 'default',
}: ProductCardProps) {
  const { addItem } = useCart()

  const featured = variant === 'featured'

  const image = (
    <div className={featured
      ? 'relative aspect-[73/100] overflow-hidden bg-[#e6ded2] shadow-[0_5px_12px_rgba(20,35,60,0.125)] transition-[translate,box-shadow] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_9px_18px_rgba(20,35,60,0.188)]'
      : 'relative aspect-[3/4] overflow-hidden bg-[#f2e1ba]'
    }>
      <ProductImage
        src={product.image}
        alt={product.name}
        className={featured
          ? 'h-full w-full object-cover transition-[transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.035]'
          : 'h-full w-full object-cover transition-transform group-hover:scale-105'
        }
      />
      {product.badge && (
        <span
          className={
            quickAdd
                ? featured
                  ? 'absolute left-[10px] top-[10px] bg-[rgba(251,248,243,0.93)] px-[8px] py-[6px] text-[7px] font-medium uppercase tracking-[0.12em] text-[#14233c]'
                  : 'absolute left-2 top-2 bg-[#fffaf0]/95 px-2 py-1 text-[9px] font-medium uppercase tracking-wide text-[#17243c] sm:left-2.5 sm:top-2.5 sm:text-[10px]'
              : 'absolute left-3 top-3 rounded bg-[#94651f] px-2.5 py-1 text-xs font-medium text-white'
          }
        >
          {product.badge}
        </span>
      )}
    </div>
  )

  const productDetails = (
    <div className={featured ? 'px-[2px] pt-[11px]' : 'space-y-1 px-2 pt-2 sm:px-3'}>
      {product.category && (
        <p className={featured
          ? 'text-[8px] font-medium uppercase tracking-[0.13em] text-[#2348a5]'
          : 'text-[9px] font-medium uppercase tracking-wide text-[#244da6] sm:text-[10px]'
        }>
          {product.category}
        </p>
      )}
      <h2 className={featured
        ? 'treasures-card-name block w-full py-[5px] text-[16px] font-medium leading-[1.25] text-[#14233c] md:text-[19px]'
        : 'line-clamp-2 font-serif text-sm leading-snug text-[#17243c] sm:text-base'
      }>
        {product.name}
      </h2>
    </div>
  )

  const price = (
    <p className={featured
      ? 'text-[12px] font-medium text-[#14233c]'
      : 'text-[11px] font-medium text-[#17243c] sm:text-xs'
    }>
      {priceFormatter.format(product.price)}
    </p>
  )
  const outOfStock = product.stock === 0

  if (quickAdd) {
    return (
      <article className={featured
        ? 'group min-w-0 overflow-visible rounded-none border-0 bg-transparent'
        : 'group overflow-hidden rounded-t-lg border border-[#e9dfcf] bg-[#fffaf0]'
      }>
        <Link
          to={`/product/${product.id}`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#244da6]"
        >
          {image}
          {productDetails}
        </Link>
        <div className={featured
          ? 'flex items-center justify-between px-0'
          : 'flex items-center justify-between gap-2 px-2 pb-2 pt-2 sm:px-3 sm:pb-2.5'
        }>
          {price}
          <button
            type="button"
            className={featured
              ? 'flex h-[29px] w-[29px] shrink-0 items-center justify-center rounded-full border border-[rgba(184,137,59,0.32)] bg-transparent text-[17px] text-[#14233c] transition-colors hover:border-[#2348a5] hover:text-[#2348a5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2348a5] disabled:cursor-not-allowed disabled:opacity-50'
              : 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#eadfcf] text-sm text-[#17243c] transition-colors hover:border-[#244da6] hover:text-[#244da6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244da6] disabled:cursor-not-allowed disabled:opacity-50'
            }
            aria-label={`Add ${product.name} to cart`}
            onClick={() => addItem(product.id)}
            disabled={product.stock === 0}
          >
            +
          </button>
        </div>
        {outOfStock && (
          <p className="px-2 pb-2 text-xs font-medium text-red-700 sm:px-3">
            Out of stock
          </p>
        )}
      </article>
    )
  }

  return (
    <Link
      to={`/product/${product.id}`}
      className="group block overflow-hidden rounded-lg border border-[#f2e1ba] bg-white transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94651f]"
    >
      {image}
      <div className="space-y-1.5 p-3 sm:p-4">
        {product.category && (
          <p className="text-xs font-medium text-[#94651f]">
            {product.category}
          </p>
        )}
        <h2 className="line-clamp-2 text-sm font-medium text-[#4b3718] sm:text-base">
          {product.name}
        </h2>
        <p className="text-sm font-semibold text-[#94651f]">
          {priceFormatter.format(product.price)}
        </p>
        {outOfStock && (
          <p className="text-sm font-medium text-red-700">Out of stock</p>
        )}
      </div>
    </Link>
  )
}