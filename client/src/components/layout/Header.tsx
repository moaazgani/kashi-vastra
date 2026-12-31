import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import useAuth from '../../hooks/useAuth'
import useCart from '../../hooks/useCart'

function Icon({ name, size = 20 }: { name: 'menu' | 'search' | 'user' | 'bag'; size?: number }) {
  const paths = {
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default function Header() {
  const { itemCount } = useCart()
  const { user, loading, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    setLogoutError(null)

    try {
      await logout()
    } catch (error: unknown) {
      setLogoutError(
        error instanceof Error ? error.message : 'Unable to log out.',
      )
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <>
      <div className="announcement">Free shipping across India <span>◆</span> Prepaid orders only</div>
      <header className="header">
        <div className="header-inner">
          <button className="icon-btn menu-btn" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle menu"><Icon name="menu" /></button>
          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/shop">Shop</NavLink>
            {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <Link className="brand" to="/">
            <span className="brand-mark">◆</span>
            <strong>KASHI VASTRA</strong>
            <small>MADE IN INDIA</small>
          </Link>
          <div className="header-actions">
            <button className="icon-btn" type="button" aria-label="Search"><Icon name="search" /></button>
            {loading ? (
              <span className="header-session" role="status">...</span>
            ) : user === null ? (
              <NavLink className="icon-btn" to="/login" aria-label="Login"><Icon name="user" /></NavLink>
            ) : (
              <button className="icon-btn" type="button" onClick={handleLogout} disabled={loggingOut} aria-label={loggingOut ? 'Logging out' : `Log out ${user.name}`}><Icon name="user" /></button>
            )}
            <Link className="icon-btn cart-btn" to="/cart" aria-label={`Open cart, ${itemCount} items`}>
              <Icon name="bag" />
              {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </Link>
          </div>
        </div>
      </header>
      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile navigation">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/shop" onClick={() => setMenuOpen(false)}>Shop</NavLink>
          {user?.role === 'ADMIN' && <NavLink to="/admin" onClick={() => setMenuOpen(false)}>Admin</NavLink>}
          {user === null && <NavLink to="/login" onClick={() => setMenuOpen(false)}>Login</NavLink>}
        </nav>
      )}
      {logoutError && (
        <p className="mx-auto max-w-7xl px-4 pb-2 text-sm text-red-700 sm:px-6" role="alert">
          {logoutError}
        </p>
      )}
    </>
  )
}