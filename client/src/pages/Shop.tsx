import { useSearchParams } from 'react-router-dom'
import CategoryFilter from '../components/product/CategoryFilter'
import ProductGrid from '../components/product/ProductGrid'
import { PRODUCT_CATEGORIES, type Category } from '../types/product'
import { products } from '../data/products'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const selectedCategory: Category | 'All' =
    PRODUCT_CATEGORIES.find((category) => category === categoryParam) ?? 'All'
  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((product) => product.category === selectedCategory)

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
      <ProductGrid products={filteredProducts} />
    </section>
  )
}