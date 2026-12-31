import { useSearchParams } from 'react-router-dom'
import CategoryFilter from '../components/product/CategoryFilter'
import ProductGrid from '../components/product/ProductGrid'
import { useProducts } from '../hooks/useProducts'
import { PRODUCT_CATEGORIES, type Category } from '../types/product'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const selectedCategory: Category | 'All' =
    PRODUCT_CATEGORIES.find((category) => category === categoryParam) ?? 'All'
  const { products, loading, error } = useProducts(
    selectedCategory === 'All' ? undefined : selectedCategory,
  )

  const handleCategoryChange = (category: Category | 'All') => {
    const nextSearchParams = new URLSearchParams(searchParams)

    if (category === 'All') {
      nextSearchParams.delete('category')
    } else {
      nextSearchParams.set('category', category)
    }

    setSearchParams(nextSearchParams)
  }

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold text-[#94651f]">Shop sarees</h1>
      <CategoryFilter
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
      />
      <ProductGrid products={products} loading={loading} error={error} />
    </section>
  )
}