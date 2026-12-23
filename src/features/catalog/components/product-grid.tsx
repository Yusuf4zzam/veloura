import { ProductCardSkeleton } from '@/shared/ui/skeleton'
import { cn } from '@/shared/lib/cn'
import type { Product } from '../types'
import { ProductCard } from './product-card'

interface ProductGridProps {
  products: Product[]
  /** How many leading cards load eagerly (above the fold). */
  priorityCount?: number
  columns?: 'shop' | 'rail'
  className?: string
}

const columnClasses = {
  shop: 'grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4',
  rail: 'grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4',
}

export function ProductGrid({ products, priorityCount = 0, columns = 'shop', className }: ProductGridProps) {
  return (
    <ul className={cn('grid', columnClasses[columns], className)}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  )
}

export function ProductGridSkeleton({ count = 8, columns = 'shop' }: { count?: number; columns?: 'shop' | 'rail' }) {
  return (
    <div role="status" aria-label="Loading products" className={cn('grid', columnClasses[columns])}>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}
