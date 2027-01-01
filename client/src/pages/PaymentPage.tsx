import { useEffect, useRef, useState, type FormEvent } from 'react'
import upiQr from '../assets/upi-qr.jpeg'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import useAuth from '../hooks/useAuth'
import { getOrder, submitOrderUtr } from '../services/orders.service'
import type { OrderReceipt } from '../types/order'
import { getCheckoutReturnTo } from '../utils/checkout-navigation'
import { formatCurrency } from '../utils/formatCurrency'

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load this order.'
}

export default function PaymentPage() {
  const { user, loading: sessionLoading } = useAuth()
  const { orderId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [orderState, setOrderState] = useState<{
    orderId: string | undefined
    order: OrderReceipt | null
    error: string | null
  }>({ orderId: undefined, order: null, error: null })
  const [editedUtr, setEditedUtr] = useState<{
    orderId: string
    value: string
  } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const submittingRef = useRef(false)
  const loading = orderId !== undefined && orderState.orderId !== orderId
  const order =
    orderState.orderId === orderId ? orderState.order : null
  const loadError =
    orderState.orderId === orderId ? orderState.error : null
  const utr =
    order === null
      ? ''
      : editedUtr?.orderId === order.id
        ? editedUtr.value
        : order.utr ?? ''

  useEffect(() => {
    if (sessionLoading || user === null || orderId === undefined) return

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
            error: getErrorMessage(loadError),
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
    const returnTo = location.pathname
    return (
      <Navigate
        to="/login"
        state={{ returnTo: getCheckoutReturnTo({ returnTo }) }}
        replace
      />
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      submittingRef.current ||
      order === null ||
      order.orderStatus !== 'PENDING' ||
      order.paymentStatus !== 'PENDING'
    ) {
      return
    }

    submittingRef.current = true
    setSubmitting(true)
    setFormError(null)

    try {
      const updatedOrder = await submitOrderUtr(order.id, utr.trim())
      navigate(
        `/order-placed?orderId=${encodeURIComponent(updatedOrder.id)}`,
        { replace: true },
      )
    } catch (submitError: unknown) {
      setFormError(getErrorMessage(submitError))
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const orderIsPending =
    order?.orderStatus === 'PENDING' && order.paymentStatus === 'PENDING'

  return (
    <main className="cart-page mx-auto min-h-[65vh] max-w-[1050px] px-4 pb-28 pt-5 md:px-10 md:pb-20 md:pt-12">
      <header className="mb-8 text-center">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">
          Manual UPI payment
        </span>
        <h1 className="cart-heading my-2 text-[42px] font-medium text-[var(--brown)] md:text-[54px]">
          Complete your payment
        </h1>
      </header>

      {loading ? (
        <p className="py-12 text-center text-sm text-[var(--muted)]" role="status">
          Loading your order...
        </p>
      ) : loadError !== null && order === null ? (
        <p className="py-8 text-center text-sm text-red-700" role="alert">
          Unable to load order details: {loadError}
        </p>
      ) : order === null ? (
        <p className="py-8 text-center text-sm text-red-700" role="alert">
          Order details are unavailable.
        </p>
      ) : (
        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)]">
          <section className="space-y-5 border border-[var(--line)] bg-[var(--ivory)] p-5 md:p-8">
            <div className="space-y-2 border-b border-[var(--line)] pb-4">
              <p className="text-sm text-[var(--muted)]">Order ID</p>
              <p className="break-all font-semibold text-[var(--brown)]">
                {order.id}
              </p>
              <p className="text-sm text-[var(--muted)]">Amount to pay</p>
              <p className="font-serif text-3xl text-[var(--brown)]">
                {formatCurrency(Number(order.totalAmount))}
              </p>
            </div>

            {order.orderStatus === 'CANCELLED' ? (
              <p className="text-sm text-red-700" role="status">
                This order has been cancelled. Contact us if you need help.
              </p>
            ) : order.orderStatus === 'CONFIRMED' &&
              order.paymentStatus === 'PAID' ? (
              <p className="text-sm text-[var(--warm)]" role="status">
                Payment verified and your order is confirmed.
              </p>
            ) : (
              <>
                <ol className="list-inside list-decimal space-y-2 text-sm leading-6 text-[var(--muted)]">
                  <li>Scan the QR code and pay the exact amount shown.</li>
                  <li>Enter the UTR from your UPI payment receipt.</li>
                  <li>
                    We will verify payment and call you before confirming the
                    order.
                  </li>
                </ol>
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <Input
                    label="UPI UTR / transaction reference"
                    name="utr"
                    autoComplete="off"
                    minLength={6}
                    maxLength={32}
                    pattern="[A-Za-z0-9]{6,32}"
                    title="Enter 6 to 32 letters or numbers from your UPI receipt."
                    required
                    value={utr}
                    onChange={(event) =>
                      setEditedUtr({
                        orderId: order.id,
                        value: event.target.value,
                      })
                    }
                    disabled={submitting || !orderIsPending}
                  />
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting || !orderIsPending}
                  >
                    {submitting
                      ? 'Submitting UTR...'
                      : order.utr
                        ? 'Update UTR'
                        : 'Submit UTR'}
                  </Button>
                </form>
                <p className="text-sm font-medium text-[var(--warm)]">
                  Order confirmation happens only after we verify your payment
                  and call you.
                </p>
              </>
            )}

            {formError !== null && (
              <p className="text-sm text-red-700" role="alert">
                {formError}
              </p>
            )}
          </section>

          <aside className="flex flex-col items-center border border-[var(--line)] bg-[var(--ivory)] p-5 md:p-7">
            <h2 className="mb-4 font-serif text-2xl text-[var(--brown)]">
              Pay with UPI
            </h2>
            <img
              src={upiQr}
              alt="Kashi Vastra UPI payment QR code"
              className="h-auto w-full max-w-[320px] rounded bg-white object-contain"
            />
            <p className="mt-4 text-center text-xs leading-5 text-[var(--muted)]">
              Please verify the displayed amount before completing your
              transfer.
            </p>
          </aside>
        </div>
      )}

      <div className="mt-7 text-center">
        <Link
          to="/shop"
          className="text-sm font-medium text-[var(--warm)] underline underline-offset-4"
        >
          Continue shopping
        </Link>
      </div>
    </main>
  )
}
