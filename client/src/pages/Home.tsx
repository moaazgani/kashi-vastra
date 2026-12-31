import HomeCategories from '../components/home/HomeCategories'
import HomeFeatured from '../components/home/HomeFeatured'
import HomeHero from '../components/home/HomeHero'
import Lookbook from '../components/home/Lookbook'
import { useProducts } from '../hooks/useProducts'

export default function Home() {
  const { products, loading, error } = useProducts()
  const heroImage = products.find((product) => product.image)?.image

  return (
    <div className="-mt-8 space-y-0">
      <HomeHero image={heroImage} />
      <div className="space-y-16 py-14 sm:space-y-20 sm:py-20">
        <HomeCategories products={products} />
        <HomeFeatured products={products} loading={loading} error={error} />
        <Lookbook />
      </div>
    </div>
  )
}
