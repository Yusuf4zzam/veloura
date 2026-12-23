import { Link } from 'react-router'
import { formatPrice } from '@/shared/lib/format'
import { Badge } from '@/shared/ui/badge'
import { ProductImage } from '@/shared/ui/product-image'
import { DELIVERY_METHODS } from '@/features/cart/domain'
import type { Order, OrderStatus } from './types'

const STATUS: Record<OrderStatus, { label: string; tone: 'muted' | 'neutral' | 'dark' }> = {
  processing: { label: 'Processing', tone: 'muted' },
  shipped: { label: 'Shipped', tone: 'neutral' },
  delivered: { label: 'Delivered', tone: 'dark' },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={STATUS[status].tone} className="border border-line">{STATUS[status].label}</Badge>
}

export function OrderItems({ order }: { order: Order }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {order.items.map((item) => (
        <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-5">
          <Link to={`/products/${item.slug}`} className="w-20 shrink-0 sm:w-24" aria-hidden tabIndex={-1}>
            <ProductImage imageKey={item.imageKey} alt="" sizes="96px" />
          </Link>
          <div className="flex min-w-0 flex-1 justify-between gap-4">
            <div>
              <Link to={`/products/${item.slug}`} className="font-display text-lg hover:text-stone">{item.name}</Link>
              <p className="mt-1 text-[0.8125rem] text-stone">
                {[item.size === 'One Size' ? null : `Size ${item.size}`, item.color, `Qty ${item.quantity}`].filter(Boolean).join(' · ')}
              </p>
            </div>
            <p className="text-[0.9375rem]">{formatPrice(item.unitPrice * item.quantity)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function OrderTotalsList({ order }: { order: Order }) {
  const row = 'flex justify-between gap-4 text-[0.9375rem]'
  return (
    <dl className="space-y-2.5">
      <div className={row}><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
      {order.discount > 0 ? <div className={`${row} text-moss`}><dt>Discount{order.promoCode ? ` (${order.promoCode})` : ''}</dt><dd>−{formatPrice(order.discount)}</dd></div> : null}
      <div className={row}><dt>Shipping</dt><dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</dd></div>
      <div className={`${row} border-t border-line pt-3 text-lg font-medium`}><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
    </dl>
  )
}

export function OrderFacts({ order }: { order: Order }) {
  const delivery = DELIVERY_METHODS.find((m) => m.id === order.deliveryMethod)
  const { shipping } = order
  return (
    <div className="grid gap-8 sm:grid-cols-3">
      <div>
        <h3 className="eyebrow mb-3">Shipping address</h3>
        <address className="text-[0.9375rem] not-italic leading-relaxed text-ink-soft">
          {shipping.firstName} {shipping.lastName}<br />
          {shipping.address1}<br />
          {shipping.address2 ? <>{shipping.address2}<br /></> : null}
          {shipping.city}, {shipping.region} {shipping.postcode}<br />
          {shipping.country}
        </address>
      </div>
      <div>
        <h3 className="eyebrow mb-3">Delivery</h3>
        <p className="text-[0.9375rem] text-ink-soft">{delivery?.label}<br />{delivery?.eta}</p>
      </div>
      <div>
        <h3 className="eyebrow mb-3">Payment</h3>
        <p className="text-[0.9375rem] text-ink-soft">{order.payment.label}</p>
      </div>
    </div>
  )
}
