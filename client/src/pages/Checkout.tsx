import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import useAuth from '../hooks/useAuth'
import useCart from '../hooks/useCart'
import { useProducts } from '../hooks/useProducts'
import { placeOrder } from '../services/orders.service'
import type { DeliveryAddress } from '../types/order'
import { getCheckoutReturnTo } from '../utils/checkout-navigation'
import { formatCurrency } from '../utils/formatCurrency'

const emptyAddress: DeliveryAddress = {
  name: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to place your order.'
}

export default function Checkout() {
  const { user, loading: sessionLoading } = useAuth()
  const { items, clearCart } = useCart()
  const location = useLocation()
  const navigate = useNavigate()
  const directProductId = new URLSearchParams(location.search).get('productId')
  const { products, loading, error, retry } = useProducts(
    undefined,
    directProductId !== null || items.length > 0,
  )
  const [deliveryAddress, setDeliveryAddress] =
    useState<DeliveryAddress>(emptyAddress)
  const [quantity, setQuantity] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)
  const submittingRef = useRef(false)

  const productsById = new Map(products.map((product) => [product.id, product]))
  const selectedProduct =
    directProductId === null ? undefined : productsById.get(directProductId)
  const orderItems =
    directProductId === null
      ? items
      : [{ productId: directProductId, quantity }]
  const unavailableItems = orderItems.filter((item) => {
    const product = productsById.get(item.productId)
    return product === undefined || product.stock < item.quantity
  })
  const directQuantityValid =
    directProductId === null ||
    (selectedProduct !== undefined &&
      Number.isSafeInteger(quantity) &&
      quantity > 0 &&
      quantity <= selectedProduct.stock)
  const subtotal = orderItems.reduce((total, item) => {
    const product = productsById.get(item.productId)
    return product === undefined ? total : total + product.price * item.quantity
  }, 0)
  const returnTo = `${location.pathname}${location.search}`

  if (sessionLoading) {
    return (
      <p className="py-12 text-center text-[var(--muted)]" role="status">
        Checking your session...
      </p>
    )
  }

  if (user === null) {
    return (
      <Navigate
        to="/login"
        state={{ returnTo: getCheckoutReturnTo({ returnTo }) ?? '/checkout' }}
        replace
      />
    )
  }

  if (items.length === 0 && directProductId === null) {
    return (
      <main className="cart-page mx-auto flex min-h-[65vh] max-w-[1260px] flex-col items-center justify-center px-4 pb-20 text-center">
        <h1 className="cart-heading mb-3 text-4xl text-[var(--brown)]">
          Your bag is empty
        </h1>
        <p className="mb-6 text-sm text-[var(--muted)]">
          Add a saree to your bag before checking out.
        </p>
        <Link
          to="/shop"
          className="inline-flex min-h-[49px] items-center justify-center border border-[var(--brown)] bg-[var(--brown)] px-6 text-sm font-semibold text-[var(--ivory)] transition-colors hover:bg-[var(--warm)]"
        >
          Continue shopping
        </Link>
      </main>
    )
  }

  function updateAddress(field: keyof DeliveryAddress, value: string) {
    setDeliveryAddress((currentAddress) => ({
      ...currentAddress,
      [field]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current || loading || error !== null) return
    if (unavailableItems.length > 0) {
      setOrderError(
        directProductId === null
          ? 'Remove unavailable products from your bag before checking out.'
          : 'This saree is unavailable or the selected quantity is out of stock.',
      )
      return
    }
    if (!directQuantityValid) {
      setOrderError('Choose a valid quantity within the available stock.')
      return
    }

    submittingRef.current = true
    setSubmitting(true)
    setOrderError(null)

    try {
      const order = await placeOrder({
        items: orderItems.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
        deliveryAddress,
      })
      if (directProductId === null) {
        clearCart()
      }
      navigate(`/checkout/payment/${encodeURIComponent(order.id)}`, {
        replace: true,
      })
    } catch (submitError: unknown) {
      setOrderError(getErrorMessage(submitError))
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <main className="cart-page mx-auto min-h-[65vh] max-w-[1260px] px-4 pb-28 pt-5 md:px-10 md:pb-20 md:pt-12">
      <header className="mb-8 text-center md:mb-10">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">
          Almost yours
        </span>
        <h1 className="cart-heading my-2 text-[44px] font-medium text-[var(--brown)] md:text-[58px]">
          Checkout
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Share where we should send your handpicked sarees.
        </p>
      </header>

      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(280px,.7fr)] md:gap-12">
        <form
          className="space-y-5 border border-[var(--line)] bg-[var(--ivory)] p-5 md:p-8"
          onSubmit={handleSubmit}
        >
          <div className="space-y-1">
            <h2 className="font-serif text-2xl text-[var(--brown)]">
              Delivery address
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Delivery is currently available within India.
            </p>
          </div>

          <Input
            label="Full name"
            name="name"
            autoComplete="name"
            maxLength={150}
            required
            value={deliveryAddress.name}
            onChange={(event) => updateAddress('name', event.target.value)}
            disabled={submitting}
          />
          <Input
            label="10-digit Indian mobile number"
            name="phone"
            type="tel"
            autoComplete="tel-national"
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            title="Enter a valid 10-digit Indian mobile number."
            maxLength={10}
            required
            value={deliveryAddress.phone}
            onChange={(event) => updateAddress('phone', event.target.value)}
            disabled={submitting}
          />
          <div className="space-y-1.5">
            <label
              htmlFor="delivery-address"
              className="block text-sm font-medium text-[var(--gold)]"
            >
              Address
            </label>
            <textarea
              id="delivery-address"
              name="address"
              autoComplete="street-address"
              rows={3}
              maxLength={500}
              required
              value={deliveryAddress.address}
              onChange={(event) => updateAddress('address', event.target.value)}
              disabled={submitting}
              className="block w-full resize-y rounded-md border border-[var(--gold)] bg-[var(--ivory)] px-3 py-2 text-[var(--brown)] focus-visible:border-[var(--gold)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--line)] disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="City"
              name="city"
              autoComplete="address-level2"
              maxLength={100}
              required
              value={deliveryAddress.city}
              onChange={(event) => updateAddress('city', event.target.value)}
              disabled={submitting}
            />
            <Input
              label="State"
              name="state"
              autoComplete="address-level1"
              maxLength={100}
              required
              value={deliveryAddress.state}
              onChange={(event) => updateAddress('state', event.target.value)}
              disabled={submitting}
            />
          </div>
          <Input
            label="6-digit PIN code"
            name="pincode"
            autoComplete="postal-code"
            inputMode="numeric"
            pattern="[1-9][0-9]{5}"
            title="Enter a valid 6-digit Indian PIN code."
            maxLength={6}
            required
            value={deliveryAddress.pincode}
            onChange={(event) => updateAddress('pincode', event.target.value)}
            disabled={submitting}
          />

          {error !== null && (
            <div className="space-y-3" role="alert">
              <p className="text-sm text-red-700">
                Unable to load your bag: {error}
              </p>
              <Button type="button" variant="outline" onClick={retry}>
                Try again
              </Button>
            </div>
          )}
          {unavailableItems.length > 0 && (
            <p className="text-sm text-red-700" role="alert">
              {directProductId === null
                ? 'One or more products in your bag are unavailable. Return to your bag to remove them before placing the order.'
                : 'This saree is unavailable or out of stock.'}
            </p>
          )}
          {orderError !== null && (
            <p className="text-sm text-red-700" role="alert">
              {orderError}
            </p>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={
              submitting ||
              loading ||
              error !== null ||
              unavailableItems.length > 0 ||
              !directQuantityValid
            }
          >
            {submitting ? 'Placing order...' : 'Place order'}
          </Button>
        </form>

        <aside className="h-fit border border-[var(--line)] bg-[var(--ivory)] p-5 shadow-[var(--shadow)] md:sticky md:top-28 md:p-7">
          <h2 className="mb-4 font-serif text-2xl text-[var(--brown)]">
            Order summary
          </h2>
          <ul className="divide-y divide-[var(--line)]">
            {orderItems.map((item) => {
              const product = productsById.get(item.productId)
              return (
                <li
                  key={item.productId}
                  className="flex items-start justify-between gap-4 py-3 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-[var(--brown)]">
                      {product?.name ?? 'Unavailable product'}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      Quantity: {item.quantity}
                    </span>
                  </span>
                  {product && (
                    <strong className="shrink-0 text-[var(--brown)]">
                      {formatCurrency(product.price * item.quantity)}
                    </strong>
                  )}
                </li>
              )
            })}
          </ul>
          {directProductId !== null && selectedProduct !== undefined && (
            <div className="border-t border-[var(--line)] pt-4">
              <Input
                label="Quantity"
                name="quantity"
                type="number"
                min={1}
                max={selectedProduct.stock}
                step={1}
                required
                value={quantity > 0 ? quantity : ''}
                onChange={(event) => {
                  const nextQuantity = event.target.valueAsNumber
                  setQuantity(Number.isNaN(nextQuantity) ? 0 : nextQuantity)
                }}
                disabled={submitting || selectedProduct.stock === 0}
              />
              {selectedProduct.stock === 0 && (
                <p className="mt-2 text-sm text-red-700" role="status">
                  This saree is out of stock.
                </p>
              )}
              {selectedProduct.stock > 0 && !directQuantityValid && (
                <p className="mt-2 text-sm text-red-700" role="alert">
                  Enter a whole-number quantity from 1 to {selectedProduct.stock}.
                </p>
              )}
            </div>
          )}
          {loading ? (
            <p className="py-4 text-sm text-[var(--muted)]" role="status">
              Loading order summary...
            </p>
          ) : (
            <>
              <div className="flex justify-between border-t border-[var(--line)] pt-4 text-sm">
                <span>Estimated total</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
                Final prices and stock are checked when you place the order.
              </p>
            </>
          )}
        </aside>
      </div>
    </main>
  )
}
