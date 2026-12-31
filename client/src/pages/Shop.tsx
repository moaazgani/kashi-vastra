import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import ProductGrid from '../components/product/ProductGrid'
import { useProducts } from '../hooks/useProducts'
import { PRODUCT_CATEGORIES, type Category } from '../types/product'

type ShopCategory = Category | 'All' | 'Luxury'
type ProductSort = 'featured' | 'price-asc' | 'newest'

const priceBands = [
  { id: 'all', label: 'All prices', matches: (_price: number) => true },
  { id: 'under-10000', label: 'Under ₹10,000', matches: (price: number) => price < 10000 },
  { id: 'under-13000', label: 'Under ₹13,000', matches: (price: number) => price < 13000 },
  { id: 'under-15000', label: 'Under ₹15,000', matches: (price: number) => price < 15000 },
  { id: 'mid', label: '₹15,000–17,999', matches: (price: number) => price >= 15000 && price < 18000 },
  { id: 'premium', label: '₹18,000–21,999', matches: (price: number) => price >= 18000 && price < 22000 },
  { id: 'heirloom', label: '₹22,000+', matches: (price: number) => price >= 22000 },
]

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [priceBand, setPriceBand] = useState('all')
  const [sort, setSort] = useState<ProductSort>('featured')
  const categoryParam = searchParams.get('category')
  const selectedCategory: ShopCategory =
    categoryParam === 'Luxury'
      ? 'Luxury'
      : PRODUCT_CATEGORIES.find((category) => category === categoryParam) ?? 'All'
  const { products, loading, error } = useProducts(
    selectedCategory === 'All' || selectedCategory === 'Luxury'
      ? undefined
      : selectedCategory,
  )

  const changeCategory = (category: ShopCategory) => {
    const nextParams = new URLSearchParams(searchParams)
    if (category === 'All') nextParams.delete('category')
    else nextParams.set('category', category)
    setSearchParams(nextParams)
  }

  const selectedPriceBand =
    priceBands.find((band) => band.id === priceBand) ?? priceBands[0]
  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory !== 'Luxury' || product.price >= 22000
      return matchesCategory && selectedPriceBand.matches(product.price)
    })
    .sort((first, second) => {
      if (sort === 'price-asc') return first.price - second.price
      if (sort === 'newest') {
        return Date.parse(second.createdAt) - Date.parse(first.createdAt)
      }
      return 0
    })
  const clearFilters = () => {
    changeCategory('All')
    setPriceBand('all')
  }

  return (
    <main className="shop-page mx-auto min-h-[65vh] max-w-[1260px] bg-[var(--cream)] px-[18px] pb-20 pt-4 sm:px-6 md:px-10 md:pb-8 md:pt-5">
      <section aria-labelledby="shop-categories" className="mb-5">
        <h1 id="shop-categories" className="shop-page-heading mb-4 text-3xl leading-tight text-[var(--brown)] md:text-4xl">
          Shop by category
        </h1>
        <div role="group" aria-labelledby="shop-categories" className="flex flex-wrap gap-2">
          {(['All', ...PRODUCT_CATEGORIES, 'Luxury'] as ShopCategory[]).map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => changeCategory(category)}
              className="min-h-11 rounded-full border border-[var(--line)] bg-[var(--ivory)] px-3 py-2 text-sm font-semibold text-[var(--brown)] transition-colors hover:border-[var(--gold)] aria-pressed:border-[var(--gold)] aria-pressed:bg-[var(--cream)] aria-pressed:ring-1 aria-pressed:ring-inset aria-pressed:ring-[var(--gold)]"
            >
              {category === 'All' ? 'All sarees' : category}
            </button>
          ))}
        </div>
      </section>
      <div role="group" aria-label="Filter by price" className="mb-4 flex flex-wrap gap-x-2">
        {priceBands.map((band) => (
          <button
            key={band.id}
            type="button"
            aria-pressed={priceBand === band.id}
            onClick={() => setPriceBand(band.id)}
            className="group inline-flex min-h-11 items-center rounded-full"
          >
            <span className="inline-flex min-h-8 items-center whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--ivory)] px-2.5 text-sm font-semibold text-[var(--brown)] group-hover:border-[var(--gold)] group-aria-pressed:border-[var(--gold)] group-aria-pressed:bg-[var(--cream)] group-aria-pressed:ring-1 group-aria-pressed:ring-inset group-aria-pressed:ring-[var(--gold)]">
              {band.label}
            </span>
          </button>
        ))}
      </div>
      <div className="shop-toolbar">
        <span aria-live="polite">
          {loading ? 'Loading sarees...' : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'saree' : 'sarees'}`}
        </span>
        <label className="shop-sort">
          <span>Sort</span>
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(event) => setSort(event.target.value as ProductSort)}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price low to high</option>
            <option value="newest">Newest</option>
          </select>
        </label>
      </div>
      {loading || error !== null ? (
        <ProductGrid products={[]} loading={loading} error={error} />
      ) : filteredProducts.length === 0 ? (
        <div className="rounded border border-[var(--line)] bg-[var(--ivory)] px-5 py-12 text-center">
          <h2 className="shop-page-heading mb-2 text-3xl text-[var(--brown)]">
            No sarees match these filters
          </h2>
          <p className="mb-5 text-sm text-[var(--muted)]">
            Try another category or price range.
          </p>
          <Button variant="outline" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ProductGrid
          products={filteredProducts}
          gridClassName="grid-cols-2 gap-x-[10px] gap-y-[26px] md:grid-cols-4 md:gap-[22px]"
        />
      )}
    </main>
  )
}
