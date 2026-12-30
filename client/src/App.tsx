import { Route, Routes } from 'react-router-dom'
import BottomNav from './components/layout/BottomNav'
import Footer from './components/layout/Footer'
import Header from './components/layout/Header'
import Cart from './pages/Cart'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Shop from './pages/Shop'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf0] text-[#4b3718]">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-20 pt-8 sm:px-6 md:pb-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
        </Routes>
      </main>
      <Footer />
      <BottomNav />
    </div>
  )
}