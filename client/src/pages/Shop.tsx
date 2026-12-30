import ProductGrid from '../components/product/ProductGrid'
import { products } from './data/products'

export default function Shop() {
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold text-[#94651f]">Shop sarees</h1>
      <ProductGrid products={products} />
    </section>
  )
}