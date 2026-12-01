import { Minus, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useCart } from '../context/CartContext'
import { formatPrice, getError } from '../lib/utils'

export default function Cart() {
  const { items, total, count, loaded, updateQuantity, removeItem } = useCart()
  const [busyId, setBusyId] = useState(null)

  const run = async (id, action, successText) => {
    setBusyId(id)
    try {
      await action()
      if (successText) toast.success(successText)
    } catch (err) {
      toast.error(getError(err))
    } finally {
      setBusyId(null)
    }
  }

  if (!loaded) return <p className="text-muted">Loading...</p>

  if (items.length === 0) {
    return (
      <div>
        <h1 className="text-4xl font-semibold tracking-tight">Cart</h1>
        <p className="mt-4 text-muted">Your cart is empty.</p>
        <Link to="/" className="btn mt-6">
          Browse the shop
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-4xl font-semibold tracking-tight">Cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <ul className="space-y-3">
          {items.map((item) => {
            const { variant } = item
            const { product } = variant
            const busy = busyId === item.id

            return (
              <li
                key={item.id}
                className="flex gap-4 rounded-2xl bg-surface p-3 ring-1 ring-white/5"
              >
                <Link
                  to={`/products/${product.slug}`}
                  className="aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-lg bg-line"
                >
                  {product.image_url && (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between py-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link to={`/products/${product.slug}`} className="font-medium">
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-sm text-muted">
                        {variant.size} / {variant.color}
                      </p>
                      <p className="mt-0.5 text-sm text-muted">{formatPrice(product.price)}</p>
                    </div>
                    <p className="font-medium">{formatPrice(product.price * item.quantity)}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-white/10 bg-white/5 text-sm">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={busy || item.quantity <= 1}
                        onClick={() => run(item.id, () => updateQuantity(item.id, item.quantity - 1))}
                        className="px-3 py-2 disabled:opacity-40"
                      >
                        <Minus size={14} strokeWidth={2} />
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={busy || item.quantity >= variant.stock}
                        onClick={() => run(item.id, () => updateQuantity(item.id, item.quantity + 1))}
                        className="px-3 py-2 disabled:opacity-40"
                      >
                        <Plus size={14} strokeWidth={2} />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => run(item.id, () => removeItem(item.id), 'Item removed')}
                      aria-label="Remove item"
                      title="Remove"
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-white/10 hover:text-danger disabled:opacity-40"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <aside className="h-fit rounded-2xl bg-surface p-6 ring-1 ring-white/5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order summary</h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Items</dt>
              <dd>{count}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base font-medium">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <Link to="/checkout" className="btn mt-6 w-full py-3">
            Checkout
          </Link>
          <p className="mt-3 text-xs text-muted">Payment is cash on delivery.</p>
        </aside>
      </div>
    </div>
  )
}