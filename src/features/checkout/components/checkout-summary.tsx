import { ChevronDown } from 'lucide-react'
import { OrderTotals } from '@/features/cart/components/order-totals'
import { PromoForm } from '@/features/cart/components/promo-form'
import { useCartTotals } from '@/features/cart/hooks'
import { useCartStore } from '@/features/cart/store'
import { formatPrice } from '@/shared/lib/format'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible'
import { ProductImage } from '@/shared/ui/product-image'
import { useCheckoutStore } from '../store'

function SummaryBody() {
  const lines = useCartStore((state) => state.lines)
  const delivery = useCheckoutStore((state) => state.delivery)
  const totals = useCartTotals(delivery.method)
  return (
    <div>
      <ul className="divide-y divide-line" aria-label="Items in your order">
        {lines.map((line) => (
          <li key={line.id} className="flex items-center gap-4 py-4">
            <div className="relative w-16 shrink-0">
              <ProductImage imageKey={line.imageKey} alt="" sizes="64px" />
              <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-ink text-[0.6875rem] text-paper">
                <span aria-hidden>{line.quantity}</span>
                <span className="sr-only">Quantity {line.quantity}</span>
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base leading-snug">{line.name}</p>
              <p className="text-[0.75rem] text-stone">{[line.size === 'One Size' ? null : line.size, line.color].filter(Boolean).join(' · ')}</p>
            </div>
            <p className="text-[0.875rem]">{formatPrice(line.unitPrice * line.quantity)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-4 border-t border-line pt-6"><PromoForm /></div>
      <div className="mt-6"><OrderTotals totals={totals} shippingLabel="Shipping" /></div>
    </div>
  )
}

export function CheckoutSummary() {
  const delivery = useCheckoutStore((state) => state.delivery)
  const totals = useCartTotals(delivery.method)
  return (
    <>
      {/* Mobile: collapsible summary above the form */}
      <Collapsible className="border-b border-line bg-white lg:hidden">
        <CollapsibleTrigger className="group container-v flex min-h-14 w-full items-center justify-between text-left text-[0.875rem]">
          <span className="flex items-center gap-2">Order summary <ChevronDown className="size-4 transition-transform motion-base group-data-[state=open]:rotate-180" aria-hidden /></span>
          <span className="font-medium">{formatPrice(totals.total)}</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="container-v pb-6"><SummaryBody /></div>
        </CollapsibleContent>
      </Collapsible>

      {/* Desktop: always visible */}
      <aside aria-label="Order summary" className="hidden bg-white p-8 lg:sticky lg:top-8 lg:block lg:self-start">
        <h2 className="mb-2 font-display text-2xl">Order summary</h2>
        <SummaryBody />
      </aside>
    </>
  )
}
