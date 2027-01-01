import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import useAuth from '../hooks/useAuth'
import { getMyOrders } from '../services/orders.service'
import type { CustomerOrder } from '../types/order'
import { getCheckoutReturnTo } from '../utils/checkout-navigation'
import { formatCurrency } from '../utils/formatCurrency'

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load your orders.'
}

export default function MyOrders() {
  const { user, loading: sessionLoading } = useAuth()
  const [reloadCount, setReloadCount] = useState(0)
  const [loadState, setLoadState] = useState<{
    requestId: number
    orders: CustomerOrder[]
    error: string | null
  }>({ requestId: -1, orders: [], error: null })
  const loading = sessionLoading || loadState.requestId !== reloadCount
  const orders = loading ? [] : loadState.orders
  const error = loading ? null : loadState.error

  useEffect(() => {
    if (sessionLoading || user === null) return

    let active = true
    getMyOrders()
      .then((loadedOrders) => {
        if (active) {
          setLoadState({
            requestId: reloadCount,
            orders: loadedOrders,
            error: null,
          })
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setLoadState({
            requestId: reloadCount,
            orders: [],
            error: errorMessage(loadError),
          })
        }
      })

    return () => {
      active = false
    }
  }, [reloadCount, sessionLoading, user])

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
        state={{ returnTo: getCheckoutReturnTo({ returnTo: '/orders' }) }}
        replace
      />
    )
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl space-y-6 px-4 pb-28 pt-5 md:px-10 md:pb-20 md:pt-12">
      <header className="text-center">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">
          Your Kashi Vastra purchases
        </span>
        <h1 className="my-2 font-serif text-4xl font-medium text-[var(--brown)] md:text-5xl">
          My Orders
        </h1>
      </header>

      {loading ? (
        <p className="py-12 text-center text-sm text-[var(--muted)]" role="status">
          Loading your orders...
        </p>
      ) : error !== null ? (
        <div className="space-y-3 text-center">
          <p className="text-sm text-red-700" role="alert">
            Unable to load your orders: {error}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="space-y-4 py-8 text-center">
          <p className="text-sm text-[var(--muted)]">You haven't placed an order yet.</p>
          <Link
            to="/shop"
            className="inline-flex min-h-[46px] items-center justify-center border border-[var(--brown)] bg-[var(--brown)] px-6 text-sm font-medium text-[var(--ivory)]"
          >
            Explore sarees
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.id}
              className="space-y-4 border border-[var(--line)] bg-[var(--ivory)] p-5 md:p-7"
            >
              <header className="flex flex-col justify-between gap-3 sm:flex-row">
                <div className="min-w-0">
                  <p className="text-xs text-[var(--muted)]">Order ID</p>
                  <p className="break-all font-medium text-[var(--brown)]">
                    {order.id}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {new Date(order.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex flex-wrap content-start gap-2 text-xs">
                  <span className="rounded-full bg-[var(--cream)] px-3 py-1 text-[var(--brown)]">
                    Order: {order.orderStatus}
                  </span>
                  <span className="rounded-full bg-[var(--cream)] px-3 py-1 text-[var(--brown)]">
                    Payment: {order.paymentStatus}
                  </span>
                </div>
              </header>

              <ul className="space-y-2 border-y border-[var(--line)] py-4 text-sm">
                {order.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex justify-between gap-4"
                  >
                    <span className="min-w-0">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="shrink-0 whitespace-nowrap">
                      {formatCurrency(Number(item.price) * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="flex justify-between gap-4 font-medium text-[var(--brown)]">
                <span>Total</span>
                <span className="whitespace-nowrap">
                  {formatCurrency(Number(order.totalAmount))}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
