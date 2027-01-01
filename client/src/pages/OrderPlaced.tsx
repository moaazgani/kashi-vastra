import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { getOrder } from '../services/orders.service'
import type { OrderReceipt } from '../types/order'
import { getCheckoutReturnTo } from '../utils/checkout-navigation'

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load this order.'
}

export default function OrderPlaced() {
  const { user, loading: sessionLoading } = useAuth()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')
  const [orderState, setOrderState] = useState<{
    orderId: string | null
    order: OrderReceipt | null
    error: string | null
  }>({ orderId: null, order: null, error: null })
  const loading =
    orderId !== null && orderState.orderId !== orderId
  const order = orderState.orderId === orderId ? orderState.order : null
  const error = orderState.orderId === orderId ? orderState.error : null

  useEffect(() => {
    if (sessionLoading || user === null || orderId === null) return

    let active = true
    getOrder(orderId)
      .then((loadedOrder) => {
        if (active) {
          setOrderState({ orderId, order: loadedOrder, error: null })
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setOrderState({
            orderId,
            order: null,
            error: errorMessage(loadError),
          })
        }
      })

    return () => {
      active = false
    }
  }, [orderId, sessionLoading, user])

  if (sessionLoading) {
    return (
      <p className="py-12 text-center text-[var(--muted)]" role="status">
        Checking your session...
      </p>
    )
  }

  if (user === null) {
    const returnTo = `${location.pathname}${location.search}`
    return (
      <Navigate
        to="/login"
        state={{ returnTo: getCheckoutReturnTo({ returnTo }) }}
        replace
      />
    )
  }

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 pb-28 text-center md:pb-20">
      {loading ? (
        <p className="text-sm text-[var(--muted)]" role="status">
          Loading your order...
        </p>
      ) : error !== null ? (
        <p className="text-sm text-red-700" role="alert">
          Unable to load order details: {error}
        </p>
      ) : order === null ? (
        <p className="text-sm text-red-700" role="alert">
          Order details are unavailable.
        </p>
      ) : order.utr === null ? (
        <div className="space-y-4">
          <p className="text-sm text-[var(--muted)]" role="status">
            A UTR has not been submitted for this order yet.
          </p>
          <Link
            to={`/checkout/payment/${encodeURIComponent(order.id)}`}
            className="inline-flex min-h-[46px] items-center justify-center border border-[var(--brown)] bg-[var(--brown)] px-6 text-sm font-medium text-[var(--ivory)]"
          >
            Submit UTR
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">
            UTR received
          </span>
          <h1 className="font-serif text-4xl font-medium text-[var(--brown)] md:text-5xl">
            Order placed
          </h1>
          <p className="text-sm text-[var(--muted)]">Order ID</p>
          <p className="break-all font-medium text-[var(--brown)]">
            {order.id}
          </p>
          <p className="text-[var(--brown)]">
            We'll verify your payment and call you to confirm.
          </p>
          <Link
            to="/orders"
            className="inline-flex min-h-[46px] items-center justify-center border border-[var(--brown)] bg-[var(--brown)] px-6 text-sm font-medium text-[var(--ivory)]"
          >
            View my orders
          </Link>
        </div>
      )}
    </main>
  )
}
