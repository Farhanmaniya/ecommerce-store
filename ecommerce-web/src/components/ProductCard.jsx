import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/utils'

export default function ProductCard({ product }) {
  const soldOut = product.variants.every((v) => v.stock === 0)

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block rounded-2xl bg-surface p-2 ring-1 ring-white/5 transition-shadow hover:ring-white/20"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-line">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            No image
          </div>
        )}

        <span className="glass absolute bottom-2 left-2 rounded-lg px-2.5 py-1 text-sm font-medium">
          {soldOut ? 'Sold out' : formatPrice(product.price)}
        </span>
      </div>

      <div className="px-2 pb-2 pt-3">
        <p className="text-sm font-medium">{product.name}</p>
        <p className="mt-0.5 text-sm text-muted">{product.category?.name}</p>
      </div>
    </Link>
  )
}