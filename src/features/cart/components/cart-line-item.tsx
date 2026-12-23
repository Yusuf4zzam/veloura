import { X } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/format'
import { ProductImage } from '@/shared/ui/product-image'
import { QuantityStepper } from '@/shared/ui/quantity-stepper'
import { Price } from '@/shared/ui/price'
import { toast } from 'sonner'
import { useCartStore } from '../store'
import type { CartLine } from '../types'

interface CartLineItemProps {
  line: CartLine
  layout?: 'drawer' | 'page'
}

export function CartLineItem({ line, layout = 'drawer' }: CartLineItemProps) {
  const setQuantity = useCartStore((state) => state.setQuantity)
  const remove = useCartStore((state) => state.remove)
  const page = layout === 'page'
  const variant = [line.size === 'One Size' ? null : `Size ${line.size}`, line.color].filter(Boolean).join(' · ')
  const max = Math.min(line.maxQuantity, 10)

  return (
    <li className={cn('flex gap-4 py-5', page && 'sm:gap-6 sm:py-7')}>
      <Link to={`/products/${line.slug}`} className={cn('block shrink-0', page ? 'w-24 sm:w-36' : 'w-24')} tabIndex={-1} aria-hidden>
        <ProductImage imageKey={line.imageKey} alt="" sizes={page ? '144px' : '96px'} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/products/${line.slug}`} className="block font-display text-[1.125rem] leading-snug hover:text-stone">
              {line.name}
            </Link>
            <p className="mt-1 text-[0.8125rem] text-stone">{variant}</p>
          </div>
          <button
            type="button"
            aria-label={`Remove ${line.name} (${variant}) from bag`}
            onClick={() => {
              remove(line.id)
              toast(`${line.name} removed from your bag`)
            }}
            className={cn('flex size-10 shrink-0 items-center justify-center text-stone transition-colors motion-fast hover:bg-sand-soft hover:text-ink', !page && '-mr-2 -mt-1')}
          >
            <X className="size-4" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        {/* On the page the remove button keeps its full 40px target inside the column, so the price is inset to share the icon's right edge. */}
        <div className={cn('mt-auto flex flex-wrap items-end justify-between gap-3 pt-3', page && 'pr-3')}>
          <QuantityStepper
            compact
            label={`${line.name} (${variant})`}
            value={line.quantity}
            max={max}
            onChange={(value) => setQuantity(line.id, value)}
          />
          <div className="text-right">
            <Price price={line.unitPrice * line.quantity} compareAtPrice={line.compareAtPrice ? line.compareAtPrice * line.quantity : undefined} size="sm" className="justify-end" />
            {line.quantity > 1 ? <p className="text-[0.75rem] text-stone">{formatPrice(line.unitPrice, { whole: true })} each</p> : null}
            {line.quantity >= max ? <p className="text-[0.75rem] text-stone">Maximum quantity</p> : null}
          </div>
        </div>
      </div>
    </li>
  )
}
