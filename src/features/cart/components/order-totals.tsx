import { formatPrice } from '@/shared/lib/format'
import type { CartTotals } from '../types'

interface OrderTotalsProps {
  totals: CartTotals
  /** Show shipping as "Calculated at checkout" style estimate label. */
  shippingLabel?: string
}

export function OrderTotals({ totals, shippingLabel = 'Estimated shipping' }: OrderTotalsProps) {
  const row = 'flex justify-between gap-4 text-[0.9375rem]'
  return (
    <div>
      <dl className="space-y-3">
        <div className={row}>
          <dt>Subtotal</dt>
          <dd>{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 ? (
          <div className={`${row} text-moss`}>
            <dt>Discount{totals.promo ? ` (${totals.promo.code})` : ''}</dt>
            <dd>−{formatPrice(totals.discount)}</dd>
          </div>
        ) : null}
        <div className={row}>
          <dt>{shippingLabel}</dt>
          <dd>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</dd>
        </div>
        <div className={`${row} border-t border-line pt-4 text-lg font-medium`}>
          <dt>Total</dt>
          <dd>{formatPrice(totals.total)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-[0.75rem] text-stone">Taxes included. Final delivery cost is confirmed at checkout.</p>
    </div>
  )
}
