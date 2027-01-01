import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import useAuth from '../../hooks/useAuth'
import useCart from '../../hooks/useCart'

function Icon({ name, size = 20 }: { name: 'search' | 'user' | 'bag'; size?: number }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default function Header() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { itemCount } = useCart()
  const { user, loading, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)
  const searchFormRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    function updateScrolledState() {
      setIsScrolled(window.scrollY > 24)
    }

    window.addEventListener('scroll', updateScrolledState, { passive: true })
    updateScrolledState()
    return () => window.removeEventListener('scroll', updateScrolledState)
  }, [])

  useEffect(() => {
    if (!searchOpen) return

    function closeSearchOnOutsideClick(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      const clickedSearchToggle =
        target instanceof Element &&
        target.closest('.mobile-search, .desktop-search') !== null
      if (searchFormRef.current?.contains(target) || clickedSearchToggle) return
      setSearchOpen(false)
    }

    document.addEventListener('pointerdown', closeSearchOnOutsideClick)
    return () =>
      document.removeEventListener('pointerdown', closeSearchOnOutsideClick)
  }, [searchOpen])

  function toggleSearch() {
    if (searchOpen) {
      setSearchOpen(false)
      return
    }

    setSearchQuery('')
    if (searchParams.has('search')) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('search')
      setSearchParams(nextParams)
    }
    setSearchOpen(true)
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextParams = new URLSearchParams(searchParams)
    const query = searchQuery.trim()
    if (query) nextParams.set('search', query)
    else nextParams.delete('search')
    const queryString = nextParams.toString()
    navigate(queryString ? `/shop?${queryString}` : '/shop')
    setSearchOpen(false)
  }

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
      <div className="announcement">Free shipping across India Prepaid orders only</div>
      <header className={`header${isScrolled ? ' header-scrolled' : ''}`}>
        <div className="header-inner">
          <div className="mobile-leading">
            <button className="icon-btn mobile-search" type="button" onClick={toggleSearch} aria-label={searchOpen ? 'Close search' : 'Open search'} aria-expanded={searchOpen} aria-controls="header-search"><Icon name="search" /></button>
          </div>
          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/shop">Shop</NavLink>
            <NavLink to="/orders">My Orders</NavLink>
            {user !== null && <NavLink to="/profile">Profile</NavLink>}
            {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <Link className="brand" to="/">
            <strong>KASHI VASTRA</strong>
            <small>MADE IN INDIA</small>
          </Link>
          <div className="header-actions">
            <button className="icon-btn desktop-search" type="button" onClick={toggleSearch} aria-label={searchOpen ? 'Close search' : 'Open search'} aria-expanded={searchOpen} aria-controls="header-search"><Icon name="search" /></button>
            <div className="desktop-profile">
              {loading ? (
                <span className="header-session" role="status">...</span>
              ) : user === null ? (
                <NavLink className="icon-btn" to="/login" aria-label="Login"><Icon name="user" /></NavLink>
              ) : (
                <button className="icon-btn" type="button" onClick={handleLogout} disabled={loggingOut} aria-label={loggingOut ? 'Logging out' : `Log out ${user.name}`}><Icon name="user" /></button>
              )}
            </div>
            <Link
              className="icon-btn cart-btn"
              to="/cart"
              aria-label={`Open cart, ${itemCount} items`}
            >
              <Icon name="bag" />
              {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </Link>
          </div>
        </div>
        {searchOpen && (
          <form
            id="header-search"
            className="header-search"
            role="search"
            ref={searchFormRef}
            onSubmit={handleSearchSubmit}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setSearchOpen(false)
            }}
          >
            <input
              type="search"
              aria-label="Search sarees"
              placeholder="Search sarees..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              autoFocus
            />
            <button type="submit">Search</button>
          </form>
        )}
      </header>
      {logoutError && (
        <p className="mx-auto max-w-7xl px-4 pb-2 text-sm text-red-700 sm:px-6" role="alert">
          {logoutError}
        </p>
      )}
    </>
  )
}