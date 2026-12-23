import { cn } from '@/shared/lib/cn'
import { discountPercent, formatPrice } from '@/shared/lib/format'

interface PriceProps {
  price: number
  compareAtPrice?: number | undefined
  showDiscount?: boolean
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function Price({ price, compareAtPrice, showDiscount = false, className, size = 'md' }: PriceProps) {
  const onSale = compareAtPrice !== undefined && compareAtPrice > price
  const sizes = { sm: 'text-[0.8125rem]', md: 'text-[0.9375rem]', lg: 'text-xl' }
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5', sizes[size], className)}>
      <span className={cn(onSale && 'text-brick', 'font-medium')}>
        <span className="sr-only">{onSale ? 'Sale price ' : 'Price '}</span>
        {formatPrice(price, { whole: true })}
      </span>
      {onSale ? (
        <>
          <s className="text-stone">
            <span className="sr-only">Original price </span>
            {formatPrice(compareAtPrice, { whole: true })}
          </s>
          {showDiscount ? <span className="text-[0.75rem] font-medium text-brick">Save {discountPercent(price, compareAtPrice)}%</span> : null}
        </>
      ) : null}
    </p>
  )
}
