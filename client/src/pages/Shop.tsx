import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import ProductGrid from '../components/product/ProductGrid'
import { useProducts } from '../hooks/useProducts'
import { PRODUCT_CATEGORIES, type Category } from '../types/product'

type ShopCategory = Category | 'All' | 'Luxury'
type ProductSort = 'featured' | 'price-asc' | 'newest'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [sort, setSort] = useState<ProductSort>('featured')
  const searchQuery = searchParams.get('search')?.trim() ?? ''
  const normalizedSearch = searchQuery.toLowerCase()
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

  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory !== 'Luxury' || product.price >= 22000
      const matchesSearch =
        normalizedSearch === '' ||
        [product.name, product.category, product.color, product.description].some(
          (field) => field?.toLowerCase().includes(normalizedSearch) ?? false,
        )
      return matchesCategory && matchesSearch
    })
    .sort((first, second) => {
      if (sort === 'price-asc') return first.price - second.price
      if (sort === 'newest') {
        return Date.parse(second.createdAt) - Date.parse(first.createdAt)
      }
      return 0
    })
  const clearFilters = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('category')
    nextParams.delete('search')
    setSearchParams(nextParams)
  }

  return (
    <main className="shop-page -mx-4 -mt-7 min-h-[65vh] max-w-[1260px] bg-[var(--cream)] px-3 pb-20 pt-0 sm:mx-auto sm:mt-0 sm:px-6 md:px-10 md:pb-8 md:pt-1">
      <section aria-labelledby="shop-categories" className="mb-5">
        <h1 id="shop-categories" className="shop-page-heading mb-4 text-3xl leading-tight text-[var(--brown)] md:text-4xl">
          Shop by category
        </h1>
        <div role="group" aria-labelledby="shop-categories" className="flex w-full flex-nowrap gap-2 overflow-x-auto pb-2">
          {(['All', ...PRODUCT_CATEGORIES, 'Luxury'] as ShopCategory[]).map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => changeCategory(category)}
              className="min-h-11 shrink-0 rounded-full border border-[var(--line)] bg-[var(--ivory)] px-3 py-2 text-sm font-semibold text-[var(--brown)] transition-colors hover:border-[var(--gold)] aria-pressed:border-[var(--gold)] aria-pressed:bg-[var(--cream)] aria-pressed:ring-1 aria-pressed:ring-inset aria-pressed:ring-[var(--gold)]"
            >
              {category === 'All' ? 'All sarees' : category}
            </button>
          ))}
        </div>
      </section>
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
            {searchQuery
              ? `No sarees found for “${searchQuery}”`
              : 'No sarees match these filters'}
          </h2>
          <p className="mb-5 text-sm text-[var(--muted)]">
            {searchQuery ? 'Try another search or category.' : 'Try another category.'}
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
