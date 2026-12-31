import { NavLink } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import useCart from '../../hooks/useCart'

type IconName = 'home' | 'shop' | 'cart' | 'profile'

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    shop: <><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><rect x="14" y="14" width="6" height="6" /></>,
    cart: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    profile: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
  }
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default function BottomNav() {
  const { itemCount } = useCart()
  const { pathname } = useLocation()
  const shopActive = pathname === '/shop' || pathname.startsWith('/product/')

  return (
    <nav aria-label="Mobile navigation" className="bottom-nav">
      <NavLink to="/" end className={({ isActive }) => `bottom-nav-link${isActive ? ' active' : ''}`}>
        <Icon name="home" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/shop" className={`bottom-nav-link${shopActive ? ' active' : ''}`}>
        <Icon name="shop" />
        <span>Shop</span>
      </NavLink>
      <NavLink to="/cart" end className={({ isActive }) => `bottom-nav-link${isActive ? ' active' : ''}`}>
        <span className="nav-icon">
          <Icon name="cart" />
          {itemCount > 0 && <b>{itemCount}</b>}
        </span>
        <span>Cart</span>
      </NavLink>
      <NavLink to="/login" className={({ isActive }) => `bottom-nav-link${isActive ? ' active' : ''}`}>
        <Icon name="profile" />
        <span>Profile</span>
      </NavLink>
    </nav>
  )
}