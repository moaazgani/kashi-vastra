import { Link, useNavigate } from 'react-router-dom'
import ProductGrid from '../components/product/ProductGrid'
import Button from '../components/ui/Button'
import { useProducts } from '../hooks/useProducts'
import { PRODUCT_CATEGORIES } from '../types/product'

export default function Home() {
  const navigate = useNavigate()
  const { products, loading, error } = useProducts()

  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="rounded-xl bg-[#f2e1ba] px-6 py-12 sm:px-10 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#94651f]">
            Woven in Banaras
          </p>
          <h1 className="text-3xl font-semibold leading-tight text-[#4b3718] sm:text-5xl">
            Banarasi sarees, woven to keep
          </h1>
          <p className="max-w-xl leading-relaxed text-[#5f4827]">
            Discover handwoven sarees that bring timeless craft and thoughtful
            detail to every occasion.
          </p>
          <Button type="button" onClick={() => navigate('/shop')}>
            Shop collection
          </Button>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-[#94651f]">
          Shop by category
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PRODUCT_CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/shop?category=${encodeURIComponent(category)}`}
              className="group flex min-h-28 flex-col justify-between rounded-lg border border-[#f2e1ba] bg-[#fffaf0] p-4 transition-colors hover:bg-[#f2e1ba] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94651f]"
            >
              <span className="font-semibold text-[#4b3718]">{category}</span>
              <span className="text-sm text-[#94651f] group-hover:underline">
                Explore sarees
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-[#94651f]">
          Featured sarees
        </h2>
        <ProductGrid
          products={products.slice(0, 4)}
          loading={loading}
          error={error}
        />
      </section>
    </div>
  )
}