import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import api from '../api'
import StatusBadge from '../components/StatusBadge'
import { formatDate, formatPrice } from '../lib/utils'

export default function OrderDetail() {
  const { id } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let ignore = false
    api
      .get(`/orders/${id}`)
      .then((res) => {
        if (!ignore) setOrder(res.data)
      })
      .catch(() => {
        if (!ignore) setNotFound(true)
      })
    return () => {
      ignore = true
    }
  }, [id])

  if (notFound) {
    return (
      <div>
        <p className="text-muted">This order was not found.</p>
        <Link to="/orders" className="mt-4 inline-block underline">
          Back to orders
        </Link>
      </div>
    )
  }

  if (!order) return <p className="text-muted">Loading...</p>

  return (
    <div>
      <Link to="/orders" className="text-sm text-muted transition-colors hover:text-ink">
        Back to orders
      </Link>

      {location.state?.placed && (
        <div className="mt-6 rounded-2xl border border-accent/30 bg-accent/10 px-5 py-4 text-sm">
          <p className="font-medium">Order placed.</p>
          <p className="mt-0.5 text-muted">You will pay in cash when it is delivered.</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="text-4xl font-semibold tracking-tight">Order #{order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-muted">Placed on {formatDate(order.created_at)}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <ul className="divide-y divide-white/10 rounded-2xl bg-surface px-5 ring-1 ring-white/5">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-4 text-sm">
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="mt-0.5 text-muted">
                  {item.size} / {item.color} x {item.quantity}
                </p>
                <p className="mt-0.5 text-muted">{formatPrice(item.price)} each</p>
              </div>
              <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-6 rounded-2xl bg-surface p-6 text-sm ring-1 ring-white/5">
          <div className="flex justify-between text-base font-medium">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>

          <div>
            <h2 className="font-medium">Shipping to</h2>
            <p className="mt-2 text-muted">{order.shipping_name}</p>
            <p className="text-muted">{order.address}</p>
            <p className="text-muted">
              {order.city} {order.pincode}
            </p>
            <p className="text-muted">{order.phone}</p>
          </div>

          <div>
            <h2 className="font-medium">Payment</h2>
            <p className="mt-2 text-muted">Cash on delivery</p>
          </div>
        </aside>
      </div>
    </div>
  )
}