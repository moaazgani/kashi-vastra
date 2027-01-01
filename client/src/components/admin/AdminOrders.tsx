import { useEffect, useState } from 'react'
import Button from '../ui/Button'
import {
  cancelOrder,
  getAdminOrders,
  markOrderPaid,
} from '../../services/admin-orders.service'
import type { AdminOrder } from '../../types/order'
import { formatCurrency } from '../../utils/formatCurrency'

interface AdminOrdersProps {
  onStockRestored: () => void
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load orders.'
}

export default function AdminOrders({ onStockRestored }: AdminOrdersProps) {
  const [loadState, setLoadState] = useState<{
    requestId: number
    orders: AdminOrder[]
    error: string | null
  }>({ requestId: -1, orders: [], error: null })
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)
  const [verifiedOrderIds, setVerifiedOrderIds] = useState<string[]>([])
  const loading = loadState.requestId !== reloadCount
  const orders = loading ? [] : loadState.orders
  const loadError = loading ? null : loadState.error

  useEffect(() => {
    let active = true

    getAdminOrders()
      .then((loadedOrders) => {
        if (active) {
          setLoadState({
            requestId: reloadCount,
            orders: loadedOrders,
            error: null,
          })
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadState({
            requestId: reloadCount,
            orders: [],
            error: errorMessage(error),
          })
        }
      })

    return () => {
      active = false
    }
  }, [reloadCount])

  async function handleAction(
    order: AdminOrder,
    action: 'confirm' | 'cancel',
  ) {
    if (busyOrderId !== null) return
    if (
      action === 'confirm' &&
      !verifiedOrderIds.includes(order.id)
    ) {
      return
    }
    if (
      action === 'cancel' &&
      !window.confirm(
        'Cancel this order and restore its stock? This does not issue a refund.',
      )
    ) {
      return
    }

    setBusyOrderId(order.id)
    setActionError(null)
    try {
      const updatedOrder =
        action === 'confirm'
          ? await markOrderPaid(order.id)
          : await cancelOrder(order.id)
      setLoadState((currentState) =>
        currentState.requestId !== reloadCount
          ? currentState
          : {
              ...currentState,
              orders: currentState.orders.map((currentOrder) =>
                currentOrder.id === updatedOrder.id
                  ? updatedOrder
                  : currentOrder,
              ),
            },
      )
      setVerifiedOrderIds((currentIds) =>
        currentIds.filter((currentId) => currentId !== updatedOrder.id),
      )
      if (action === 'cancel') {
        onStockRestored()
      }
    } catch (error: unknown) {
      setActionError(errorMessage(error))
    } finally {
      setBusyOrderId(null)
    }
  }

  return (
    <section className="space-y-4">
      <header>
        <h2 className="text-xl font-semibold text-[var(--gold)]">Orders</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Verify the UTR and call the customer before marking an order paid and
          confirmed.
        </p>
      </header>

      {actionError !== null && (
        <p className="text-sm text-red-700" role="alert">
          {actionError}
        </p>
      )}
      {loading ? (
        <p className="py-6 text-center text-sm text-[var(--muted)]" role="status">
          Loading orders...
        </p>
      ) : loadError !== null ? (
        <div className="space-y-3">
          <p className="text-sm text-red-700" role="alert">
            Unable to load orders: {loadError}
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
        <p className="rounded-lg border border-[var(--line)] bg-[var(--ivory)] p-6 text-center text-sm text-[var(--muted)]">
          No orders yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const isBusy = busyOrderId === order.id
            const canConfirm =
              order.orderStatus === 'PENDING' &&
              order.paymentStatus === 'PENDING' &&
              order.utr !== null

            return (
              <li
                key={order.id}
                className="space-y-4 rounded-lg border border-[var(--line)] bg-[var(--ivory)] p-4 md:p-6"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">
                      Order ID
                    </p>
                    <p className="break-all font-semibold text-[var(--brown)]">
                      {order.id}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {new Date(order.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-[var(--cream)] px-3 py-1 text-[var(--brown)]">
                      Order: {order.orderStatus}
                    </span>
                    <span className="rounded-full bg-[var(--cream)] px-3 py-1 text-[var(--brown)]">
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="grid gap-4 border-y border-[var(--line)] py-4 md:grid-cols-2">
                  <div className="space-y-1 text-sm">
                    <h3 className="font-semibold text-[var(--brown)]">
                      Delivery details
                    </h3>
                    <p>{order.deliveryAddress.name}</p>
                    <p>{order.deliveryAddress.phone}</p>
                    <p>
                      {order.deliveryAddress.address},{' '}
                      {order.deliveryAddress.city},{' '}
                      {order.deliveryAddress.state}{' '}
                      {order.deliveryAddress.pincode}
                    </p>
                  </div>
                  <div className="space-y-1 text-sm">
                    <h3 className="font-semibold text-[var(--brown)]">
                      UTR
                    </h3>
                    <p className="break-all">
                      {order.utr ?? 'Waiting for customer UTR'}
                    </p>
                    <p className="font-medium">
                      Total: {formatCurrency(Number(order.totalAmount))}
                    </p>
                  </div>
                </div>

                <ul className="space-y-2 text-sm">
                  {order.items.map((item) => (
                    <li
                      key={item.productId}
                      className="flex justify-between gap-4"
                    >
                      <span>
                        {item.product.name} × {item.quantity}
                      </span>
                      <span className="whitespace-nowrap">
                        {formatCurrency(Number(item.price) * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2">
                  {canConfirm && (
                    <label className="flex w-full items-start gap-2 text-sm text-[var(--muted)]">
                      <input
                        type="checkbox"
                        checked={verifiedOrderIds.includes(order.id)}
                        onChange={(event) =>
                          setVerifiedOrderIds((currentIds) =>
                            event.target.checked
                              ? [...currentIds, order.id]
                              : currentIds.filter(
                                  (currentId) => currentId !== order.id,
                                ),
                          )
                        }
                        disabled={isBusy || busyOrderId !== null}
                      />
                      I verified the payment and called the customer.
                    </label>
                  )}
                  <Button
                    type="button"
                    disabled={
                      !canConfirm ||
                      !verifiedOrderIds.includes(order.id) ||
                      isBusy ||
                      busyOrderId !== null
                    }
                    onClick={() => void handleAction(order, 'confirm')}
                  >
                    {isBusy ? 'Updating...' : 'Mark paid & confirmed'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      order.orderStatus === 'CANCELLED' ||
                      isBusy ||
                      busyOrderId !== null
                    }
                    onClick={() => void handleAction(order, 'cancel')}
                  >
                    {isBusy ? 'Updating...' : 'Cancel & restore stock'}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
