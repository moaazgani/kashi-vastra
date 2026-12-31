import { Link } from 'react-router-dom'
import ProductGrid from '../product/ProductGrid'
import type { Product } from '../../types/product'

interface HomeFeaturedProps {
  products: Product[]
  loading: boolean
  error: string | null
}

export default function HomeFeatured({
  products,
  loading,
  error,
}: HomeFeaturedProps) {
  return (
    <section
      id="home-featured"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pb-16 font-['Inter',sans-serif] md:px-10 md:pb-24 lg:px-16"
    >
      <div className="mb-7 grid gap-3 border-t border-[var(--line)] pt-5 md:mb-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">
            Curated for you
          </span>
          <h2 className="treasures-title mt-2 text-[clamp(2.25rem,5vw,4.5rem)] font-medium leading-[1] tracking-tight text-[var(--brown)]">
            Treasures from our looms
          </h2>
        </div>
      </div>
      <ProductGrid
        products={products.slice(0, 4)}
        loading={loading}
        error={error}
        quickAdd
        cardVariant="featured"
        gridClassName="grid-cols-2 gap-x-[10px] gap-y-[26px] md:grid-cols-4 md:gap-[22px]"
      />
      <Link
        to="/shop"
        className="mt-7 inline-flex min-h-[49px] items-center justify-center gap-3 rounded-[7px] border border-[var(--brown)] bg-transparent px-[22px] py-0 text-[10px] font-semibold uppercase tracking-[0.11em] text-[var(--brown)] transition-[transform,background,color] hover:-translate-y-0.5 hover:bg-[var(--brown)] hover:text-[var(--ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--warm)] focus-visible:ring-offset-2 active:translate-y-0 active:scale-[0.98]"
      >
        View all sarees
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14M14 7l5 5-5 5" />
        </svg>
      </Link>
    </section>
  )
}
