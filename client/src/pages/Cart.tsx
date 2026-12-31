import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import ProductImage from '../components/product/ProductImage'
import { useProducts } from '../hooks/useProducts'
import useCart from '../hooks/useCart'

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export default function Cart() {
  const { items, removeItem, updateQuantity } = useCart()
  const { products, loading, error, retry } = useProducts(
    undefined,
    items.length > 0,
  )

  if (items.length === 0) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-[#94651f]">Your cart</h1>
        <p className="text-[#4b3718]">Your cart is empty.</p>
        <Link
          to="/shop"
          className="inline-flex rounded-md bg-[#94651f] px-4 py-2 font-medium text-white hover:bg-[#795218] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94651f]"
        >
          Shop sarees
        </Link>
      </section>
    )
  }

  if (loading || error !== null) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-[#94651f]">Your cart</h1>
        {loading ? (
          <p className="text-[#4b3718]" role="status">
            Loading cart items...
          </p>
        ) : (
          <>
            <p className="text-[#4b3718]" role="alert">
              Unable to load cart items: {error}
            </p>
            <Button type="button" variant="outline" onClick={retry}>
              Try again
            </Button>
          </>
        )}
      </section>
    )
  }

  const productsById = new Map(products.map((product) => [product.id, product]))
  const total = items.reduce((sum, item) => {
    const product = productsById.get(item.productId)
    return product ? sum + product.price * item.quantity : sum
  }, 0)

  return (
    <section className="space-y-6 pb-20 md:pb-0">
      <h1 className="text-2xl font-semibold text-[#94651f]">Your cart</h1>
      {products.length === 0 && (
        <p className="text-[#4b3718]" role="status">
          Products in your cart are unavailable.
        </p>
      )}
      <ul className="space-y-4">
        {items.map((item) => {
          const product = productsById.get(item.productId)

          return (
            <li
              key={item.productId}
              className="flex flex-col gap-4 rounded-lg border border-[#f2e1ba] bg-white p-4 sm:flex-row sm:items-center"
            >
              {product ? (
                <>
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    className="h-32 w-24 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    {product.category && (
                      <p className="text-sm font-medium text-[#94651f]">
                        {product.category}
                      </p>
                    )}
                    <h2 className="font-semibold text-[#4b3718]">
                      {product.name}
                    </h2>
                    <p className="text-sm text-[#4b3718]">
                      {priceFormatter.format(product.price)} each
                    </p>
                  </div>
                </>
              ) : (
                <p className="min-w-0 flex-1 text-[#4b3718]">
                  Product unavailable
                </p>
              )}
              <div className="flex items-center gap-3">
                <div
                  role="group"
                  aria-label={`Quantity for ${product?.name ?? 'unavailable product'}`}
                  className="flex items-center gap-2"
                >
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 w-9 px-0 py-0"
                    aria-label="Decrease quantity"
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity - 1)
                    }
                  >
                    −
                  </Button>
                  <span className="min-w-6 text-center text-[#4b3718]">
                    {item.quantity}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 w-9 px-0 py-0"
                    aria-label="Increase quantity"
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity + 1)
                    }
                  >
                    +
                  </Button>
                </div>
                {product && (
                  <p className="min-w-24 text-right font-semibold text-[#94651f]">
                    {priceFormatter.format(product.price * item.quantity)}
                  </p>
                )}
                <Button
                  type="button"
                  variant="text"
                  className="px-2"
                  onClick={() => removeItem(item.productId)}
                >
                  Remove
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="flex justify-between border-t border-[#f2e1ba] pt-4 text-lg font-semibold text-[#94651f]">
        <span>Total</span>
        <span>{priceFormatter.format(total)}</span>
      </div>
    </section>
  )
}