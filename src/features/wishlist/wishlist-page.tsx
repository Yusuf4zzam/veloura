import { Heart } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { toCartItem } from '@/features/cart/from-product'
import { useCartStore } from '@/features/cart/store'
import { ProductCard } from '@/features/catalog/components/product-card'
import { isInStock, requiresSize, stockFor } from '@/features/catalog/domain'
import { useProductsBySlug } from '@/features/catalog/queries'
import type { Product } from '@/features/catalog/types'
import { useSeo } from '@/shared/hooks/use-seo'
import { Breadcrumbs } from '@/shared/ui/breadcrumbs'
import { Button } from '@/shared/ui/button'
import { buttonVariants } from '@/shared/ui/button-variants'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { ProductGridSkeleton } from '@/features/catalog/components/product-grid'
import { pluralize } from '@/shared/lib/format'
import { useWishlistStore } from './store'

function MoveToBag({ product }: { product: Product }) {
  const add = useCartStore((state) => state.add)
  const remove = useWishlistStore((state) => state.remove)
  const needsSize = requiresSize(product)
  const [size, setSize] = useState('')
  const [error, setError] = useState(false)
  const soldOut = !isInStock(product)

  if (soldOut) {
    return <p className="mt-3 text-[0.8125rem] text-brick">Currently sold out</p>
  }

  const move = () => {
    const chosen = needsSize ? size : (product.sizes[0] ?? '')
    if (!chosen) {
      setError(true)
      return
    }
    add(toCartItem(product, chosen, product.colors[0]?.name ?? ''), 1)
    remove(product.id)
    toast.success('Moved to your bag', { description: product.name })
  }

  return (
    <div className="mt-auto pt-3">
      {needsSize ? (
        <>
          <label htmlFor={`size-${product.id}`} className="sr-only">Size for {product.name}</label>
          <select
            id={`size-${product.id}`}
            value={size}
            onChange={(event) => {
              setSize(event.target.value)
              setError(false)
            }}
            aria-invalid={error || undefined}
            aria-describedby={error ? `size-error-${product.id}` : undefined}
            className="mb-2 h-11 w-full border border-line bg-white px-3 text-[0.8125rem] focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          >
            <option value="">Select size</option>
            {product.sizes.map((option) => (
              <option key={option} value={option} disabled={stockFor(product, option) < 1}>
                {option}{stockFor(product, option) < 1 ? ' (sold out)' : ''}
              </option>
            ))}
          </select>
          {error ? <p id={`size-error-${product.id}`} role="alert" className="mb-2 text-[0.8125rem] text-brick">Please select a size.</p> : null}
        </>
      ) : null}
      <Button variant="outline" size="sm" block onClick={move}>Move to bag</Button>
    </div>
  )
}

export function WishlistPage() {
  useSeo({ title: 'Wishlist', noindex: true })
  const items = useWishlistStore((state) => state.items)
  const remove = useWishlistStore((state) => state.remove)
  const results = useProductsBySlug(items.map((item) => item.slug))

  if (items.length === 0) {
    return (
      <div className="container-v py-16 lg:py-24">
        <EmptyState
          headingLevel={1}
          icon={<Heart className="size-12" strokeWidth={1} aria-hidden />}
          title="Your wishlist is empty"
          description="Tap the heart on any piece to save it here for later."
          action={<Link to="/shop" className={buttonVariants({ size: 'lg' })}>Discover the collection</Link>}
        />
      </div>
    )
  }

  const loaded = results.flatMap((result) => (result.data ? [result.data.product] : []))
  const pending = results.some((result) => result.isPending)
  const failed = results.some((result) => result.isError)

  return (
    <div className="container-v pb-8 pt-8 lg:pt-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />
      <h1 className="mt-6 text-5xl">Wishlist <span className="text-2xl text-stone">({pluralize(items.length, 'item')})</span></h1>

      <div className="mt-10">
        {pending && loaded.length === 0 ? (
          <ProductGridSkeleton count={Math.min(items.length, 4)} columns="rail" />
        ) : failed && loaded.length === 0 ? (
          <ErrorState title="We couldn’t load your wishlist" onRetry={() => results.forEach((result) => void result.refetch())} />
        ) : (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 lg:grid-cols-4">
            {items.map((item) => {
              const product = loaded.find((p) => p.id === item.productId)
              return (
                <li key={item.productId} className="flex flex-col">
                  {product ? (
                    <>
                      <ProductCard product={product} />
                      <MoveToBag product={product} />
                    </>
                  ) : (
                    <div className="border border-line p-4 text-[0.875rem] text-stone">
                      {pending ? 'Loading…' : 'This item could not be loaded.'}
                      <button type="button" onClick={() => remove(item.productId)} className="mt-2 block underline underline-offset-4">Remove</button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
