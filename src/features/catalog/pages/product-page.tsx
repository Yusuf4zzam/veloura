import { ChevronDown } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '@/shared/lib/api'
import { useSeo } from '@/shared/hooks/use-seo'
import { discountPercent } from '@/shared/lib/format'
import { Breadcrumbs } from '@/shared/ui/breadcrumbs'
import { buttonVariants } from '@/shared/ui/button-variants'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { Price } from '@/shared/ui/price'
import { Rating } from '@/shared/ui/rating'
import { Skeleton } from '@/shared/ui/skeleton'
import { ProductGallery } from '../components/product-gallery'
import { ProductRail } from '../components/product-rail'
import { PurchasePanel } from '../components/purchase-panel'
import { Reviews } from '../components/reviews'
import { isInStock, isOnSale } from '../domain'
import { useProduct, useProductsBySlug, useRelatedProducts } from '../queries'
import { useRecentlyViewed } from '../recently-viewed'
import { CATEGORY_META } from '../taxonomy'
import type { Product } from '../types'

function Accordion({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[0.75rem] font-medium uppercase tracking-[0.16em] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 transition-transform duration-300 group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pb-6 text-[0.875rem] text-ink-soft">{children}</div>
    </details>
  )
}

function ProductSkeleton() {
  return (
    <div className="container-v py-10" role="status" aria-label="Loading product">
      <Skeleton className="h-4 w-56" />
      <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_1fr]">
        <Skeleton className="aspect-[4/5] w-full" />
        <div className="space-y-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  )
}

function ProductJsonLd({ product }: { product: Product }) {
  useEffect(() => {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      image: product.images.map((image) => `${window.location.origin}/images/products/${image.key}-1200.webp`),
      brand: { '@type': 'Brand', name: 'Veloura' },
      aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        price: (product.price / 100).toFixed(2),
        availability: isInStock(product) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    })
    document.head.appendChild(script)
    return () => script.remove()
  }, [product])
  return null
}

function RecentlyViewed({ currentSlug }: { currentSlug: string }) {
  const slugs = useRecentlyViewed((state) => state.slugs).filter((slug) => slug !== currentSlug).slice(0, 4)
  const results = useProductsBySlug(slugs)
  const products = results.flatMap((result) => (result.data ? [result.data.product] : []))
  if (slugs.length === 0 || products.length === 0) return null
  return <ProductRail id="recently-viewed" title="Recently viewed" products={products} isPending={false} isError={false} />
}

export function ProductPage() {
  const { slug = '' } = useParams()
  const query = useProduct(slug)
  const related = useRelatedProducts(slug)
  const record = useRecentlyViewed((state) => state.record)
  const product = query.data?.product

  useSeo({
    title: product?.name ?? 'Product',
    description: product ? `${product.description}` : undefined,
    ...(product ? { canonicalPath: `/products/${product.slug}`, image: `/images/products/${product.images[0]?.key ?? product.slug}-1200.webp` } : {}),
    noindex: query.isError,
  })

  useEffect(() => {
    if (product) record(product.slug)
  }, [product, record])

  if (query.isPending) return <ProductSkeleton />

  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404
    return notFound ? (
      <div className="container-v py-20">
        <EmptyState
          title="This piece is no longer available"
          description="It may have been removed from the collection or the link may be incorrect."
          action={<Link to="/shop" className={buttonVariants({})}>Continue shopping</Link>}
        />
      </div>
    ) : (
      <div className="container-v py-20">
        <ErrorState error={query.error} title="We couldn’t load this product" onRetry={() => void query.refetch()} />
      </div>
    )
  }

  const { reviews } = query.data
  const category = CATEGORY_META[query.data.product.category]
  const item = query.data.product
  const badge = !isInStock(item) ? 'Sold out' : isOnSale(item) && item.compareAtPrice ? `−${discountPercent(item.price, item.compareAtPrice)}%` : item.isNew ? 'New' : undefined

  return (
    <>
      <ProductJsonLd product={item} />
      <div className="container-v pt-6 lg:pt-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Shop', to: '/shop' },
            { label: category.name, to: `/shop?category=${item.category}` },
            { label: item.name },
          ]}
        />
        <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 xl:gap-24">
          <ProductGallery key={item.id} images={item.images} badge={badge} />

          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow">{category.name}</p>
            <h1 className="mt-3 text-4xl lg:text-5xl">{item.name}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Price price={item.price} compareAtPrice={item.compareAtPrice} showDiscount size="lg" />
              <a href="#reviews" className="rounded-sm">
                <Rating value={item.rating} count={item.reviewCount} />
                <span className="sr-only">Read reviews</span>
              </a>
            </div>
            <p className="mt-6 max-w-prose text-ink-soft">{item.description}</p>

            <PurchasePanel key={item.id} product={item} />

            <div className="mt-10 border-t border-line">
              <Accordion title="Details & care" defaultOpen>
                <ul className="list-disc space-y-1.5 pl-5">
                  {item.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </Accordion>
              <Accordion title="Shipping & returns">
                <p>Orders over $200 ship free (standard, 3–5 working days). Express and next-day delivery are available at checkout.</p>
                <p className="mt-3">Not quite right? Return unworn items with their tags within 30 days for a full refund. Returns are free.</p>
                <p className="mt-3"><Link to="/pages/shipping-returns" className="underline underline-offset-4">Read the full policy</Link></p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      <div className="container-v mt-20 lg:mt-28">
        <Reviews reviews={reviews} rating={item.rating} />
      </div>

      <ProductRail
        id="related"
        title="You may also like"
        products={related.data?.items}
        isPending={related.isPending}
        isError={related.isError}
        error={related.error}
        onRetry={() => void related.refetch()}
      />
      <RecentlyViewed currentSlug={item.slug} />
    </>
  )
}
