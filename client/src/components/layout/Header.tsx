import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import Button from '../ui/Button'
import useAuth from '../../hooks/useAuth'
import useCart from '../../hooks/useCart'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'text-[#94651f]'
      : 'text-[#4b3718] hover:bg-[#f2e1ba] hover:text-[#94651f]'
  }`

export default function Header() {
  const { itemCount } = useCart()
  const { user, loading, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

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
    <header className="border-b border-[#f2e1ba] bg-[#fffaf0]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="shrink-0 whitespace-nowrap text-lg font-semibold tracking-tight text-[#94651f] sm:text-xl"
        >
          Kashi Vastra
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-2 sm:flex">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={linkClass}>
            Shop
          </NavLink>
          <NavLink to="/cart" end className={linkClass}>
            Cart ({itemCount})
          </NavLink>
        </nav>
        <div className="flex min-w-0 shrink items-center gap-1 sm:gap-2">
          {loading ? (
            <span className="text-sm text-[#94651f]" role="status">
              Checking session...
            </span>
          ) : user === null ? (
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
          ) : (
            <>
              {user.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  className="shrink-0 rounded px-2 py-2 text-sm font-medium text-[#94651f] transition-colors hover:bg-[#f2e1ba]"
                >
                  Admin
                </NavLink>
              )}
              <span
                className="min-w-0 max-w-14 truncate text-xs font-medium text-[#4b3718] sm:max-w-40 sm:text-sm"
                title={user.name}
              >
                {user.name}
              </span>
              <Button
                type="button"
                variant="text"
                className="shrink-0 whitespace-nowrap px-2 py-1 text-xs sm:text-sm"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? 'Logging out...' : 'Logout'}
              </Button>
            </>
          )}
        </div>
      </div>
      {logoutError && (
        <p className="mx-auto max-w-7xl px-4 pb-2 text-sm text-red-700 sm:px-6" role="alert">
          {logoutError}
        </p>
      )}
    </header>
  )
}