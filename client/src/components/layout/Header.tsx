import { Link, NavLink } from 'react-router-dom'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'text-[#94651f]'
      : 'text-[#4b3718] hover:bg-[#f2e1ba] hover:text-[#94651f]'
  }`

export default function Header() {
  return (
    <header className="border-b border-[#f2e1ba] bg-[#fffaf0]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="text-xl font-semibold tracking-tight text-[#94651f]"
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
        </nav>
      </div>
    </header>
  )
}