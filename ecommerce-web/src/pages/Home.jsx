import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api'
import ProductCard from '../components/ProductCard'

const tabClass = (active) =>
  `shrink-0 rounded-lg px-3.5 py-2 text-sm transition-colors ${
    active ? 'bg-accent font-medium text-paper' : 'text-muted hover:bg-white/5 hover:text-ink'
  }`

export default function Home() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const search = params.get('search') ?? ''
  const page = Number(params.get('page') ?? 1)
  const key = `${category}|${search}|${page}`

  const [categories, setCategories] = useState([])
  const [result, setResult] = useState(null)
  const [query, setQuery] = useState(search)
  const [prevSearch, setPrevSearch] = useState(search)

  // Keep the input in sync when the URL changes (back button, clear filters)
  if (search !== prevSearch) {
    setPrevSearch(search)
    setQuery(search)
  }

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data))
  }, [])

  useEffect(() => {
    let ignore = false
    api.get('/products', { params: { category, search, page } }).then((res) => {
      if (!ignore) setResult({ key, data: res.data })
    })
    return () => {
      ignore = true
    }
  }, [key, category, search, page])

  const loading = result?.key !== key
  const data = result?.data

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([name, value]) => {
      if (value) next.set(name, value)
      else next.delete(name)
    })
    setParams(next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    update({ search: query.trim(), page: '' })
  }

  const handleQueryChange = (e) => {
    const value = e.target.value
    setQuery(value)
    if (value === '' && search) update({ search: '', page: '' })
  }

  const clearSearch = () => {
    setQuery('')
    update({ search: '', page: '' })
  }

  return (
    <div>
      <h1 className="text-4xl font-semibold tracking-tight">Shop</h1>
      {data && <p className="mt-1 text-sm text-muted">{data.total} products</p>}

      <div className="glass sticky top-20 z-30 mt-6 flex flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto">
          <button onClick={() => update({ category: '', page: '' })} className={tabClass(!category)}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => update({ category: c.slug, page: '' })}
              className={tabClass(category === c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="relative">
          <Search
            size={16}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            enterKeyHint="search"
            aria-label="Search products"
            placeholder="Search products"
            value={query}
            onChange={handleQueryChange}
            className="input py-2 pl-10 pr-9 sm:w-64"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted transition-colors hover:text-ink"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          )}
        </form>
      </div>

      {!data && <p className="mt-10 text-muted">Loading...</p>}

      {data && data.data.length === 0 && (
        <div className="mt-10">
          <p className="text-muted">No products found.</p>
          {(search || category) && (
            <button
              onClick={() => update({ search: '', category: '', page: '' })}
              className="btn-outline mt-4"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {data && data.data.length > 0 && (
        <div
          className={`mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 ${
            loading ? 'opacity-60' : ''
          }`}
        >
          {data.data.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {data && data.last_page > 1 && (
        <div className="mt-12 flex items-center justify-between text-sm">
          <button
            disabled={page <= 1}
            onClick={() => update({ page: page - 1 })}
            className="btn-outline"
          >
            Previous
          </button>
          <span className="text-muted">
            Page {data.current_page} of {data.last_page}
          </span>
          <button
            disabled={page >= data.last_page}
            onClick={() => update({ page: page + 1 })}
            className="btn-outline"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}