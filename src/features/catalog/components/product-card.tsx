import { Link } from 'react-router'
import { WishlistButton } from '@/features/wishlist/components'
import { discountPercent } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { Price } from '@/shared/ui/price'
import { ProductImage } from '@/shared/ui/product-image'
import { isInStock, isOnSale } from '../domain'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
  priority?: boolean
  sizes?: string
}

function ProductBadge({ product }: { product: Product }) {
  if (!isInStock(product)) return <Badge tone="muted">Sold out</Badge>
  if (isOnSale(product) && product.compareAtPrice) return <Badge tone="sale">−{discountPercent(product.price, product.compareAtPrice)}%</Badge>
  if (product.isNew) return <Badge tone="dark">New</Badge>
  if (product.bestSeller) return <Badge tone="neutral">Best seller</Badge>
  return null
}

export function ProductCard({ product, priority = false, sizes = '(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw' }: ProductCardProps) {
  const [primary, secondary] = product.images
  const soldOut = !isInStock(product)
  return (
    <article className="group relative">
      {/* The title link below is the accessible link; this image link only widens the click target. */}
      <Link to={`/products/${product.slug}`} className="block" tabIndex={-1} aria-hidden>
        <div className="relative overflow-hidden">
          {primary ? (
            <ProductImage
              imageKey={primary.key}
              alt={primary.alt}
              sizes={sizes}
              priority={priority}
              imgClassName={soldOut ? 'opacity-70' : undefined}
            />
          ) : null}
          {secondary ? (
            <ProductImage
              imageKey={secondary.key}
              alt=""
              sizes={sizes}
              className="!absolute inset-0 opacity-0 transition-opacity duration-500 ease-[var(--ease-luxe)] group-hover:opacity-100 max-[1023px]:hidden"
              style={{ aspectRatio: 'auto' }}
            />
          ) : null}
          <div className="pointer-events-none absolute left-3 top-3">
            <ProductBadge product={product} />
          </div>
        </div>
      </Link>
      <WishlistButton product={product} className="absolute right-2 top-2 opacity-100 transition-opacity duration-300 lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover:opacity-100" />
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[1.0625rem] leading-snug tracking-normal">
            <Link to={`/products/${product.slug}`} className="hover:underline hover:underline-offset-4">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-[0.75rem] text-stone">
            <span className="flex -space-x-1" aria-hidden>
              {product.colors.slice(0, 4).map((color) => (
                <span key={color.name} className="size-3 rounded-full border border-paper ring-1 ring-line" style={{ backgroundColor: color.hex }} />
              ))}
            </span>
            <span>
              {product.colors.length} {product.colors.length === 1 ? 'colour' : 'colours'}
              <span className="sr-only">: {product.colors.map((c) => c.name).join(', ')}</span>
            </span>
          </p>
        </div>
        <Price price={product.price} compareAtPrice={product.compareAtPrice} size="sm" className="shrink-0 flex-col items-end gap-0 text-right" />
      </div>
    </article>
  )
}
