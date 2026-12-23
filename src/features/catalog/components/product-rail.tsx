import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ErrorState } from '@/shared/ui/error-state'
import { ProductGrid, ProductGridSkeleton } from './product-grid'
import type { Product } from '../types'

interface ProductRailProps {
  id: string
  title: string
  eyebrow?: string
  products: Product[] | undefined
  isPending: boolean
  isError: boolean
  error?: unknown
  onRetry?: () => void
  skeletonCount?: number
  action?: { label: string; to: string }
  children?: ReactNode
}

/** A titled product section that handles its own loading and error states. */
export function ProductRail({ id, title, eyebrow, products, isPending, isError, error, onRetry, skeletonCount = 4, action }: ProductRailProps) {
  return (
    <section aria-labelledby={id} className="container-v py-14 lg:py-20">
      <div className="mb-10 flex items-end justify-between gap-6">
        <div>
          {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
          <h2 id={id} className="text-4xl lg:text-5xl">{title}</h2>
        </div>
        {action ? (
          <Link to={action.to} className="hidden min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px] sm:inline-flex">
            {action.label}
          </Link>
        ) : null}
      </div>
      {isPending ? (
        <ProductGridSkeleton count={skeletonCount} columns="rail" />
      ) : isError ? (
        <ErrorState error={error} {...(onRetry ? { onRetry } : {})} title={`We couldn’t load ${title.toLowerCase()}`} />
      ) : (
        <ProductGrid products={products ?? []} columns="rail" />
      )}
      {action ? (
        <div className="mt-10 sm:hidden">
          <Link to={action.to} className="inline-flex min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px]">
            {action.label}
          </Link>
        </div>
      ) : null}
    </section>
  )
}
