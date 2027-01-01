import { Link, useNavigate } from 'react-router-dom'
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
  const navigate = useNavigate()
  const { addItem } = useCart()

  const featured = variant === 'featured'

  const image = (
    <div className={featured
      ? 'relative aspect-[73/100] overflow-hidden bg-[var(--cream)] shadow-[var(--product-shadow)] transition-[translate,box-shadow] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[var(--product-shadow-hover)]'
      : 'relative aspect-[3/4] overflow-hidden bg-[var(--cream)]'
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
                  ? 'absolute left-[10px] top-[10px] bg-[var(--badge-surface)] px-[8px] py-[6px] text-[7px] font-medium uppercase tracking-[0.12em] text-[var(--brown)]'
                  : 'absolute left-2 top-2 bg-[var(--ivory)]/95 px-2 py-1 text-[9px] font-medium uppercase tracking-wide text-[var(--brown)] sm:left-2.5 sm:top-2.5 sm:text-[10px]'
              : 'absolute left-3 top-3 rounded bg-[var(--gold)] px-2.5 py-1 text-xs font-medium text-[var(--ivory)]'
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
          ? 'text-[8px] font-medium uppercase tracking-[0.13em] text-[var(--warm)]'
          : 'text-[9px] font-medium uppercase tracking-wide text-[var(--warm)] sm:text-[10px]'
        }>
          {product.category}
        </p>
      )}
      <h2 className={featured
        ? 'treasures-card-name block w-full py-[5px] text-[16px] font-medium leading-[1.25] text-[var(--brown)] md:text-[19px]'
        : 'line-clamp-2 font-serif text-sm leading-snug text-[var(--brown)] sm:text-base'
      }>
        {product.name}
      </h2>
    </div>
  )

  const price = (
    <p className={featured
      ? 'text-[12px] font-medium text-[var(--brown)]'
      : 'text-[11px] font-medium text-[var(--brown)] sm:text-xs'
    }>
      {priceFormatter.format(product.price)}
    </p>
  )
  const outOfStock = product.stock === 0

  if (quickAdd) {
    return (
      <article className={featured
        ? 'group min-w-0 overflow-visible rounded-none border-0 bg-transparent'
        : 'group overflow-hidden rounded-t-lg border border-[var(--line)] bg-[var(--ivory)]'
      }>
        <Link
          to={`/product/${product.id}`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--warm)]"
        >
          {image}
          {productDetails}
        </Link>
        <div className={featured
          ? 'space-y-2 px-0'
          : 'space-y-2 px-2 pb-2 pt-2 sm:px-3 sm:pb-2.5'
        }>
          {price}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              className={featured
                ? 'min-h-8 whitespace-nowrap rounded-full border border-[var(--line)] px-1 text-[7px] font-medium uppercase tracking-wide text-[var(--brown)] transition-colors hover:border-[var(--warm)] hover:text-[var(--warm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warm)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[8px]'
                : 'min-h-8 whitespace-nowrap rounded border border-[var(--line)] px-1 text-[9px] font-medium text-[var(--brown)] transition-colors hover:border-[var(--warm)] hover:text-[var(--warm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warm)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[10px]'
              }
              aria-label={`Add ${product.name} to cart`}
              onClick={() => addItem(product.id)}
              disabled={outOfStock}
            >
              Add to cart
            </button>
            <button
              type="button"
              className={featured
                ? 'min-h-8 whitespace-nowrap rounded-full border border-[var(--brown)] bg-[var(--brown)] px-1 text-[7px] font-medium uppercase tracking-wide text-[var(--ivory)] transition-colors hover:border-[var(--warm)] hover:bg-[var(--warm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warm)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[8px]'
                : 'min-h-8 whitespace-nowrap rounded border border-[var(--brown)] bg-[var(--brown)] px-1 text-[9px] font-medium text-[var(--ivory)] transition-colors hover:border-[var(--warm)] hover:bg-[var(--warm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warm)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[10px]'
              }
              aria-label={`Order ${product.name} now`}
              onClick={() =>
                navigate(`/checkout?productId=${encodeURIComponent(product.id)}`)
              }
              disabled={outOfStock}
            >
              Order now
            </button>
          </div>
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
    <article className="group overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--ivory)] transition-shadow hover:shadow-md">
      <Link
        to={`/product/${product.id}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
      >
        {image}
        <div className="space-y-1.5 p-3 sm:p-4">
          {product.category && (
            <p className="text-xs font-medium text-[var(--gold)]">
              {product.category}
            </p>
          )}
          <h2 className="line-clamp-2 text-sm font-medium text-[var(--brown)] sm:text-base">
            {product.name}
          </h2>
          <p className="text-sm font-semibold text-[var(--gold)]">
            {priceFormatter.format(product.price)}
          </p>
          {outOfStock && (
            <p className="text-sm font-medium text-red-700">Out of stock</p>
          )}
        </div>
      </Link>
      <div className="grid grid-cols-2 gap-2 px-3 pb-3 sm:px-4 sm:pb-4">
        <button
          type="button"
          className="min-h-9 rounded border border-[var(--line)] px-2 text-[10px] font-medium text-[var(--brown)] transition-colors hover:border-[var(--warm)] hover:text-[var(--warm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warm)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
          aria-label={`Add ${product.name} to cart`}
          onClick={() => addItem(product.id)}
          disabled={outOfStock}
        >
          Add to cart
        </button>
        <button
          type="button"
          className="min-h-9 rounded border border-[var(--brown)] bg-[var(--brown)] px-2 text-[10px] font-medium text-[var(--ivory)] transition-colors hover:border-[var(--warm)] hover:bg-[var(--warm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warm)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
          aria-label={`Order ${product.name} now`}
          onClick={() =>
            navigate(`/checkout?productId=${encodeURIComponent(product.id)}`)
          }
          disabled={outOfStock}
        >
          Order now
        </button>
      </div>
    </article>
  )
}