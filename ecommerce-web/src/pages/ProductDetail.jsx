import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatPrice, getError } from '../lib/utils'

export default function ProductDetail() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  const [product, setProduct] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    let ignore = false
    api
      .get(`/products/${slug}`)
      .then((res) => {
        if (ignore) return
        setProduct(res.data)
        setColor(res.data.variants[0]?.color ?? '')
      })
      .catch(() => {
        if (!ignore) setNotFound(true)
      })
    return () => {
      ignore = true
    }
  }, [slug])

  if (notFound) {
    return (
      <div>
        <p className="text-muted">This product was not found.</p>
        <Link to="/" className="mt-4 inline-block underline">
          Back to shop
        </Link>
      </div>
    )
  }

  if (!product) return <p className="text-muted">Loading...</p>

  const colors = [...new Set(product.variants.map((v) => v.color))]
  const variantsForColor = product.variants.filter((v) => v.color === color)
  const variant = variantsForColor.find((v) => v.size === size)

  const selectColor = (value) => {
    setColor(value)
    setSize('')
    setQuantity(1)
  }

  const selectSize = (value) => {
    setSize(value)
    setQuantity(1)
  }

  const handleAdd = async () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }

    setAdding(true)
    try {
      await addToCart(variant.id, quantity)
      toast.success('Added to cart', {
        action: { label: 'View cart', onClick: () => navigate('/cart') },
      })
    } catch (err) {
      toast.error(getError(err, 'Could not add to cart'))
    } finally {
      setAdding(false)
    }
  }

  return (
    <div>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={16} strokeWidth={1.75} />
        Back to shop
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-line">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              No image
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-muted">{product.category?.name}</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight">{product.name}</h1>
          <p className="mt-3 text-xl">{formatPrice(product.price)}</p>

          {product.description && (
            <p className="mt-6 text-sm leading-relaxed text-muted">{product.description}</p>
          )}

          <div className="mt-8">
            <p className="mb-2 text-sm font-medium">Color</p>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => selectColor(c)}
                  className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
                    color === c
                      ? 'border-ink bg-ink text-paper'
                      : 'border-white/10 bg-white/5 hover:border-white/30'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Size</p>
            <div className="flex flex-wrap gap-2">
              {variantsForColor.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={v.stock === 0}
                  onClick={() => selectSize(v.size)}
                  className={`min-w-12 rounded-lg border px-4 py-2 text-sm transition-colors disabled:cursor-not-allowed ${
                    size === v.size
                      ? 'border-ink bg-ink text-paper'
                      : v.stock === 0
                        ? 'border-white/5 text-muted/50 line-through'
                        : 'border-white/10 bg-white/5 hover:border-white/30'
                  }`}
                >
                  {v.size}
                </button>
              ))}
            </div>
            {variant && variant.stock <= 5 && (
              <p className="mt-2 text-sm text-accent">Only {variant.stock} left</p>
            )}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-white/10 bg-white/5">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
                className="px-3.5 py-3 disabled:opacity-40"
              >
                <Minus size={14} strokeWidth={2} />
              </button>
              <span className="w-8 text-center text-sm">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={!variant || quantity >= variant.stock}
                onClick={() => setQuantity(quantity + 1)}
                className="px-3.5 py-3 disabled:opacity-40"
              >
                <Plus size={14} strokeWidth={2} />
              </button>
            </div>

            <button onClick={handleAdd} disabled={!variant || adding} className="btn flex-1 py-3">
              <ShoppingBag size={18} strokeWidth={1.75} />
              {variant ? 'Add to cart' : 'Select a size'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}