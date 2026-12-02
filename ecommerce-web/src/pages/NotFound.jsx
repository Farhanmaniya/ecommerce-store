import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-surface ring-1 ring-white/10">
        <span
          aria-hidden="true"
          className="absolute -inset-2 rounded-full border border-dashed border-accent/40"
        />
        <ShoppingBag size={44} strokeWidth={1.5} className="text-accent" />
        <span className="absolute -bottom-2 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold tracking-wider text-paper">
          404
        </span>
      </div>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Looks like this item isn&apos;t on the rack. The page you&apos;re looking for may have been moved or removed.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="btn px-6">
          Back to shop
        </Link>
        <Link to="/cart" className="btn-outline px-6">
          View bag
        </Link>
      </div>
    </div>
  )
}
