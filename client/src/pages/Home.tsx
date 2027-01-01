import HomeCategories from '../components/home/HomeCategories'
import HomeFeatured from '../components/home/HomeFeatured'
import HomeHero from '../components/home/HomeHero'
import HomeStory from '../components/home/HomeStory'
import { useProducts } from '../hooks/useProducts'

export default function Home() {
  const { products, loading, error } = useProducts()

  return (
    <div className="-mt-8 space-y-0">
      <HomeHero />
      <div className="space-y-16 py-14 sm:space-y-20 sm:py-20">
        <HomeCategories products={products} />
        <HomeFeatured products={products} loading={loading} error={error} />
        <HomeStory />
      </div>
    </div>
  )
}
