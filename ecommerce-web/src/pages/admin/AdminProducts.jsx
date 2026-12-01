import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import api from '../../api'
import { formatPrice, getError } from '../../lib/utils'

export default function AdminProducts() {
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState(null)
  const key = `${page}|${reloadKey}`

  useEffect(() => {
    let ignore = false
    api.get('/admin/products', { params: { page } }).then((res) => {
      if (!ignore) setResult({ key, data: res.data })
    })
    return () => {
      ignore = true
    }
  }, [key, page])

  const loading = result?.key !== key
  const data = result?.data

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    try {
      await api.delete(`/admin/products/${product.id}`)
      toast.success('Product deleted')
      setReloadKey((k) => k + 1)
    } catch (err) {
      toast.error(getError(err, 'Could not delete the product'))
    }
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Products</h1>
          {data && <p className="mt-1 text-sm text-muted">{data.total} products</p>}
        </div>
        <Link to="/admin/products/new" className="btn">
          <Plus size={16} strokeWidth={2} />
          Add product
        </Link>
      </div>

      {!data && <p className="mt-8 text-muted">Loading...</p>}

      {data && data.data.length === 0 && <p className="mt-8 text-muted">No products yet.</p>}

      {data && data.data.length > 0 && (
        <div
          className={`mt-8 overflow-x-auto rounded-2xl bg-surface ring-1 ring-white/5 ${
            loading ? 'opacity-60' : ''
          }`}
        >
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-white/10 text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {data.data.map((product) => {
                const stock = product.variants.reduce((sum, v) => sum + v.stock, 0)

                return (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md bg-line">
                          {product.image_url && (
                            <img
                              src={product.image_url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <span className="font-medium">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{product.category?.name}</td>
                    <td className="px-4 py-3">{formatPrice(product.price)}</td>
                    <td className="px-4 py-3">{stock}</td>
                    <td className="px-4 py-3 text-muted">
                      {product.is_active ? 'Active' : 'Hidden'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          aria-label={`Edit ${product.name}`}
                          title="Edit"
                          className="rounded-lg p-2 text-muted transition-colors hover:bg-white/10 hover:text-ink"
                        >
                          <Pencil size={16} strokeWidth={1.75} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          title="Delete"
                          className="rounded-lg p-2 text-muted transition-colors hover:bg-white/10 hover:text-danger"
                        >
                          <Trash2 size={16} strokeWidth={1.75} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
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