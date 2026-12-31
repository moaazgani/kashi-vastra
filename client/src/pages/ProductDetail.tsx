import { Link, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import ProductImage from '../components/product/ProductImage'
import { useProduct } from '../hooks/useProducts'
import useCart from '../hooks/useCart'

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export default function ProductDetail() {
  const { id } = useParams()
  const { addItem } = useCart()
  const { product, loading, error, retry } = useProduct(id)

  if (loading || error !== null) {
    return (
      <section className="space-y-6">
        <Link
          to="/shop"
          className="inline-flex text-sm font-medium text-[var(--gold)] underline underline-offset-4"
        >
          Back to shop
        </Link>
        {loading ? (
          <p className="text-[var(--brown)]" role="status">
            Loading saree...
          </p>
        ) : (
          <div className="space-y-3">
            <p className="text-[var(--brown)]" role="alert">
              Unable to load saree: {error}
            </p>
            <Button type="button" variant="outline" onClick={retry}>
              Try again
            </Button>
          </div>
        )}
      </section>
    )
  }

  if (!product) {
    return (
      <section className="space-y-6">
        <Link
          to="/shop"
          className="inline-flex text-sm font-medium text-[var(--gold)] underline underline-offset-4"
        >
          Back to shop
        </Link>
        <p className="text-[var(--brown)]" role="status">
          Product not found
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <Link
        to="/shop"
        className="inline-flex text-sm font-medium text-[var(--gold)] underline underline-offset-4"
      >
        Back to shop
      </Link>
      <div className="grid gap-8 md:grid-cols-2 md:items-start">
        <div className="relative overflow-hidden rounded-lg bg-[var(--cream)]">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="aspect-[3/4] w-full object-cover"
          />
          {product.badge && (
            <span className="absolute left-4 top-4 rounded bg-[var(--gold)] px-3 py-1.5 text-sm font-medium text-[var(--ivory)]">
              {product.badge}
            </span>
          )}
        </div>
        <div className="space-y-4 pb-20 md:pb-0">
          {product.category && (
            <p className="text-sm font-medium text-[var(--gold)]">
              {product.category}
            </p>
          )}
          <h1 className="text-2xl font-semibold text-[var(--brown)] sm:text-3xl">
            {product.name}
          </h1>
          {product.color && (
            <p className="text-[var(--brown)]">Color: {product.color}</p>
          )}
          <p className="text-xl font-semibold text-[var(--gold)]">
            {priceFormatter.format(product.price)}
          </p>
          {product.description && (
            <p className="leading-relaxed text-[var(--brown)]">
              {product.description}
            </p>
          )}
          {(product.fabric || product.weave || product.length || product.care) && (
            <section className="space-y-3 border-t border-[var(--line)] pt-4">
              <h2 className="text-lg font-semibold text-[var(--gold)]">
                Product details
              </h2>
              <dl className="space-y-3 text-sm">
                {product.fabric && (
                  <div>
                    <dt className="font-medium text-[var(--gold)]">Fabric</dt>
                    <dd className="text-[var(--brown)]">{product.fabric}</dd>
                  </div>
                )}
                {product.weave && (
                  <div>
                    <dt className="font-medium text-[var(--gold)]">Weave</dt>
                    <dd className="text-[var(--brown)]">{product.weave}</dd>
                  </div>
                )}
                {product.length && (
                  <div>
                    <dt className="font-medium text-[var(--gold)]">Length</dt>
                    <dd className="text-[var(--brown)]">{product.length}</dd>
                  </div>
                )}
                {product.care && (
                  <div>
                    <dt className="font-medium text-[var(--gold)]">Care</dt>
                    <dd className="text-[var(--brown)]">{product.care}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}
          {product.stock === 0 && (
            <p className="font-medium text-red-700">Out of stock</p>
          )}
          <Button
            type="button"
            onClick={() => addItem(product.id)}
            disabled={product.stock === 0}
          >
            Add to cart
          </Button>
        </div>
      </div>
    </section>
  )
}