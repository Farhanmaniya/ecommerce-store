import { LayoutDashboard, LogOut, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { subscribeApiLoading } from '../api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import Logo from './Logo'

const linkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors ${
    isActive ? 'bg-white/10 text-ink' : 'text-muted hover:text-ink'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count, loading: cartLoading } = useCart()
  const [apiLoading, setApiLoading] = useState(false)
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const showBagSpinner = apiLoading || cartLoading

  useEffect(() => subscribeApiLoading(setApiLoading), [])

  const handleLogout = async () => {
    navigate('/')
    await logout()
    toast.success('Logged out')
  }

  return (
    <header className="sticky top-3 z-40 mx-auto mt-3 w-full max-w-6xl px-4">
      <nav className="glass flex items-center justify-between rounded-2xl px-5 py-3">
        <Logo />

        <div className="flex items-center gap-1 text-sm">
          <NavLink to="/" end className={linkClass}>
            Shop
          </NavLink>

          {user && !isAdmin && (
            <NavLink to="/orders" className={linkClass}>
              Orders
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              <LayoutDashboard size={18} strokeWidth={1.75} />
              <span className="hidden sm:inline">Dashboard</span>
            </NavLink>
          )}

          {!isAdmin && (
            <NavLink to="/cart" aria-label="Cart" className={linkClass}>
              <span className="relative inline-flex items-center justify-center">
                {showBagSpinner && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1.5 animate-spin rounded-full border-2 border-accent/25 border-t-accent"
                  />
                )}
                <ShoppingBag size={18} strokeWidth={1.75} className={showBagSpinner ? 'opacity-70' : ''} />
                {count > 0 && (
                  <span className="absolute -right-2.5 -top-2 min-w-4 rounded-md bg-accent px-1 text-center text-[10px] font-semibold leading-4 text-paper">
                    {count}
                  </span>
                )}
              </span>
            </NavLink>
          )}

          {user ? (
            <>
              <span className="mx-2 hidden text-muted md:inline">{user.name}</span>
              <button
                onClick={handleLogout}
                aria-label="Logout"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-muted transition-colors hover:text-ink"
              >
                <LogOut size={18} strokeWidth={1.75} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <Link to="/register" className="btn ml-2 py-2">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}