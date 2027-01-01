import { Route, Routes } from 'react-router-dom'
import RequireAdmin from './components/auth/RequireAdmin'
import BottomNav from './components/layout/BottomNav'
import Footer from './components/layout/Footer'
import Header from './components/layout/Header'
import Admin from './pages/Admin'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import Login from './pages/Login'
import MyOrders from './pages/MyOrders'
import OrderPlaced from './pages/OrderPlaced'
import PaymentPage from './pages/PaymentPage'
import ProductDetail from './pages/ProductDetail'
import Profile from './pages/Profile'
import Register from './pages/Register'
import Shop from './pages/Shop'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--cream)] text-[var(--brown)]">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-20 pt-8 sm:px-6 md:pb-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/payment/:orderId" element={<PaymentPage />} />
          <Route path="/order-placed" element={<OrderPlaced />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
        </Routes>
      </main>
      <Footer />
      <BottomNav />
    </div>
  )
}