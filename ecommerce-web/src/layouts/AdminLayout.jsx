import { ClipboardList, LogOut, Package, Store } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

const itemClass = ({ isActive }) =>
  `inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 transition-colors ${
    isActive ? 'bg-white/10 text-ink' : 'text-muted hover:bg-white/5 hover:text-ink'
  }`

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    navigate('/')
    await logout()
    toast.success('Logged out')
  }

  return (
    <div className="min-h-screen lg:flex">
      <aside className="flex flex-col border-b border-white/10 bg-surface lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-3 lg:px-5 lg:py-6">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="rounded-md border border-white/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted">
              Admin
            </span>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Logout"
            className="rounded-lg p-2 text-muted transition-colors hover:text-ink lg:hidden"
          >
            <LogOut size={18} strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 text-sm lg:flex-col lg:overflow-visible lg:pb-0">
          <NavLink to="/admin" end className={itemClass}>
            <Package size={18} strokeWidth={1.75} />
            Products
          </NavLink>
          <NavLink to="/admin/orders" className={itemClass}>
            <ClipboardList size={18} strokeWidth={1.75} />
            Orders
          </NavLink>
          <NavLink to="/" className={itemClass}>
            <Store size={18} strokeWidth={1.75} />
            View store
          </NavLink>
        </nav>

        <div className="mt-auto hidden border-t border-white/10 p-4 lg:block">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
          <button
            onClick={handleLogout}
            className="mt-3 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
          >
            <LogOut size={16} strokeWidth={1.75} />
            Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-8 lg:px-10 lg:py-10">
        <Outlet />
      </main>
    </div>
  )
}