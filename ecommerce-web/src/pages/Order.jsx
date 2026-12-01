import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import StatusBadge from '../components/StatusBadge'
import { formatDate, formatPrice } from '../lib/utils'

export default function Orders() {
  const [orders, setOrders] = useState(null)

  useEffect(() => {
    let ignore = false
    api.get('/orders').then((res) => {
      if (!ignore) setOrders(res.data)
    })
    return () => {
      ignore = true
    }
  }, [])

  if (!orders) return <p className="text-muted">Loading...</p>

  return (
    <div>
      <h1 className="text-4xl font-semibold tracking-tight">Orders</h1>

      {orders.length === 0 ? (
        <div>
          <p className="mt-4 text-muted">You have not placed any orders yet.</p>
          <Link to="/" className="btn mt-6">
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

            return (
              <li key={order.id}>
                <Link
                  to={`/orders/${order.id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-surface p-5 ring-1 ring-white/5 transition-shadow hover:ring-white/20"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <p className="font-medium">Order #{order.id}</p>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {formatDate(order.created_at)} - {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </p>
                    <p className="mt-1 truncate text-sm text-muted">
                      {order.items.map((item) => item.product_name).join(', ')}
                    </p>
                  </div>
                  <p className="shrink-0 font-medium">{formatPrice(order.total)}</p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}