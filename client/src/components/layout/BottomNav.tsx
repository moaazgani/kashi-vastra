import { NavLink } from 'react-router-dom'
import useCart from '../../hooks/useCart'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-12 flex-1 items-center justify-center rounded-md text-sm font-medium transition-colors ${
    isActive
      ? 'bg-[#f2e1ba] text-[#94651f]'
      : 'text-[#4b3718] hover:bg-[#f2e1ba]'
  }`

export default function BottomNav() {
  const { itemCount } = useCart()

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-10 flex gap-1 border-t border-[#f2e1ba] bg-[#fffaf0] px-2 py-2 sm:hidden"
    >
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
  )
}