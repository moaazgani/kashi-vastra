import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import ProductImage from '../components/product/ProductImage'
import { useProducts } from '../hooks/useProducts'
import useCart from '../hooks/useCart'
import { formatCurrency } from '../utils/formatCurrency'

export default function Cart() {
  const { items, removeItem, updateQuantity } = useCart()
  const { products, loading, error, retry } = useProducts(
    undefined,
    items.length > 0,
  )

  if (items.length === 0) {
    return (
      <main className="cart-page cart-empty mx-auto flex min-h-[65vh] max-w-[1260px] flex-col items-center justify-center px-4 pb-28 pt-12 text-center md:pb-20">
        <span className="mb-6 grid h-[78px] w-[78px] place-items-center rounded-full bg-[var(--ivory)] text-[var(--gold)]" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8h14l-1 12H6L5 8Z" />
            <path d="M9 9V6a3 3 0 0 1 6 0v3" />
          </svg>
        </span>
        <span className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--warm)]">Your bag is waiting</span>
        <h1 className="cart-heading my-[10px] text-4xl font-medium text-[var(--brown)]">Beautiful things belong here</h1>
        <p className="mb-[25px] max-w-[400px] text-[13px] leading-[1.7] text-[var(--muted)]">Explore our handpicked collection of authentic Banarasi weaves.</p>
        <Link to="/shop" className="inline-flex min-h-[49px] items-center justify-center rounded-[2px] border border-[var(--brown)] bg-[var(--brown)] px-[22px] text-sm font-semibold tracking-[0.025em] text-[var(--ivory)] transition-[transform,background,color] duration-200 hover:-translate-y-0.5 hover:border-[var(--warm)] hover:bg-[var(--warm)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[var(--warm)] focus-visible:outline-offset-[3px]">
          Continue shopping
        </Link>
      </main>
    )
  }

  if (loading || error !== null) {
    return (
      <main className="cart-page mx-auto min-h-[65vh] max-w-[1260px] px-4 pb-28 pt-10 md:px-10 md:pb-20">
        <h1 className="cart-heading mb-6 text-4xl font-medium text-[var(--brown)]">Shopping bag</h1>
        {loading ? (
          <p className="text-sm text-[var(--muted)]" role="status">Loading cart items...</p>
        ) : (
          <div role="alert">
            <p className="mb-4 text-sm text-[var(--muted)]">Unable to load cart items: {error}</p>
            <Button type="button" variant="outline" onClick={retry}>Try again</Button>
          </div>
        )}
      </main>
    )
  }

  const productsById = new Map(products.map((product) => [product.id, product]))
  const subtotal = items.reduce((sum, item) => {
    const product = productsById.get(item.productId)
    return product ? sum + product.price * item.quantity : sum
  }, 0)

  return (
    <main className="cart-page mx-auto min-h-[65vh] max-w-[1260px] px-4 pb-28 pt-4 md:px-10 md:pb-20 md:pt-[75px]">
      <div className="mb-7 text-center md:mb-10">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">Your selection</span>
        <h1 className="cart-heading my-2 text-[44px] font-medium text-[var(--brown)] md:text-[58px]">Shopping bag</h1>
        <p className="text-sm text-[var(--muted)]">{items.length} {items.length === 1 ? 'piece' : 'pieces'} in your bag</p>
      </div>
      {products.length === 0 && (
        <p className="mb-4 text-sm text-[var(--muted)]" role="status">Products in your cart are unavailable.</p>
      )}
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.55fr)_minmax(280px,.75fr)] md:gap-16">
        <div>
          <ul>
            {items.map((item) => {
              const product = productsById.get(item.productId)
              return (
                <li key={item.productId} className="grid grid-cols-[92px_minmax(0,1fr)_auto] gap-[14px] border-b border-[var(--line)] py-[18px] md:grid-cols-[120px_minmax(0,1fr)_auto] md:gap-[22px]">
                  {product ? (
                    <>
                      <ProductImage src={product.image} alt={product.name} className="h-[126px] w-full object-cover md:h-[158px]" />
                      <div className="min-w-0">
                        {product.category && <span className="text-[8px] uppercase tracking-[0.1em] text-[var(--warm)]">{product.category}</span>}
                        <h2 className="cart-item-name my-[7px] text-[17px] font-medium text-[var(--brown)] md:text-[22px]">{product.name}</h2>
                        <small className="text-[9px] text-[var(--muted)]">{formatCurrency(product.price)} each</small>
                        <div role="group" aria-label={`Quantity for ${product.name}`} className="mt-[15px] flex h-[30px] w-[89px] border border-[var(--line)]">
                          <button type="button" className="grid w-[30px] place-items-center text-[var(--brown)] disabled:opacity-40" aria-label={`Decrease ${product.name} quantity`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.productId, item.quantity - 1)}>−</button>
                          <span className="grid flex-1 place-items-center text-[10px]">{item.quantity}</span>
                          <button type="button" className="grid w-[30px] place-items-center text-[var(--brown)]" aria-label={`Increase ${product.name} quantity`} onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="col-span-2 self-center text-sm text-[var(--muted)]">Product unavailable</p>
                  )}
                  <div className="flex flex-col items-end justify-between">
                    <button type="button" className="p-1 text-[var(--muted)] hover:text-[var(--brown)]" aria-label={`Remove ${product?.name ?? 'unavailable product'}`} onClick={() => removeItem(item.productId)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                    </button>
                    {product && <strong className="whitespace-nowrap text-[11px] font-medium text-[var(--brown)]">{formatCurrency(product.price * item.quantity)}</strong>}
                  </div>
                </li>
              )
            })}
          </ul>
          <Link to="/shop" className="mb-[34px] mt-5 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--brown)] hover:text-[var(--warm)]">
            <span aria-hidden="true">←</span> Continue shopping
          </Link>
        </div>
        <aside className="h-fit bg-[var(--ivory)] p-5 shadow-[var(--shadow)] md:sticky md:top-[120px] md:p-8">
          <span className="mb-4 inline-block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">Order summary</span>
          <div className="flex justify-between py-[9px] text-[11px]">
            <span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong>
          </div>
          <div className="cart-summary-total mt-2 flex justify-between border-t border-[var(--line)] pt-[18px] text-lg">
            <span>Total</span><strong>{formatCurrency(subtotal)}</strong>
          </div>
          <Link to="/checkout" className="mt-6 flex min-h-[49px] w-full items-center justify-center rounded-[7px] bg-[var(--warm)] px-4 text-[10px] font-semibold uppercase tracking-[0.11em] text-[var(--ivory)] transition-colors hover:bg-[var(--brown)] focus-visible:outline-2 focus-visible:outline-[var(--warm)] focus-visible:outline-offset-[3px]">
            Checkout
          </Link>
        </aside>
      </div>
    </main>
  )
}
