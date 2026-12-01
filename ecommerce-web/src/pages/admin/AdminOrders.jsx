import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import api from '../../api'
import StatusBadge from '../../components/StatusBadge'
import { formatDate, formatPrice, getError } from '../../lib/utils'

const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState(null)
  const key = `${page}|${reloadKey}`

  useEffect(() => {
    let ignore = false
    api.get('/admin/orders', { params: { page } }).then((res) => {
      if (!ignore) setResult({ key, data: res.data })
    })
    return () => {
      ignore = true
    }
  }, [key, page])

  const loading = result?.key !== key
  const data = result?.data

  const handleStatus = async (order, status) => {
    try {
      await api.put(`/admin/orders/${order.id}/status`, { status })
      toast.success(`Order #${order.id} marked as ${status}`)
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(getError(err, 'Could not update the status'))
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-semibold tracking-tight">Orders</h1>
      {data && <p className="mt-1 text-sm text-muted">{data.total} orders</p>}

      {!data && <p className="mt-8 text-muted">Loading...</p>}

      {data && data.data.length === 0 && <p className="mt-8 text-muted">No orders yet.</p>}

      {data && data.data.length > 0 && (
        <ul className={`mt-8 space-y-3 ${loading ? 'opacity-60' : ''}`}>
          {data.data.map((order) => (
            <li key={order.id} className="rounded-2xl bg-surface p-5 ring-1 ring-white/5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <p className="font-medium">Order #{order.id}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {order.user?.name} - {formatDate(order.created_at)} - {order.city}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <p className="font-medium">{formatPrice(order.total)}</p>
                  <select
                    aria-label="Order status"
                    value={order.status}
                    onChange={(e) => handleStatus(order, e.target.value)}
                    className="input w-auto py-1.5 capitalize"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="mt-3 text-sm text-muted">
                {order.items
                  .map((item) => `${item.product_name} (${item.size}/${item.color}) x ${item.quantity}`)
                  .join(', ')}
              </p>
            </li>
          ))}
        </ul>
      )}

      {data && data.last_page > 1 && (
        <div className="mt-8 flex items-center justify-between text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-outline">
            Previous
          </button>
          <span className="text-muted">
            Page {data.current_page} of {data.last_page}
          </span>
          <button
            disabled={page >= data.last_page}
            onClick={() => setPage(page + 1)}
            className="btn-outline"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}