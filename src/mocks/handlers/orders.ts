import { http } from 'msw'
import { computeTotals, makeLineId } from '@/features/cart/domain'
import type { CartLine } from '@/features/cart/types'
import { stockFor } from '@/features/catalog/domain'
import { createOrderSchema } from '@/features/checkout/schemas'
import type { Order } from '@/features/orders/types'
import { addSubscriber, getOrders, getProductById, saveOrder } from '../db'
import { userFromRequest } from './auth'
import { HttpError, simulate } from './respond'

function generateOrderNumber(existing: Set<string>): string {
  for (;;) {
    const candidate = `VL-${new Date().getFullYear()}-${String(10_000 + Math.floor(Math.random() * 89_999))}`
    if (!existing.has(candidate)) return candidate
  }
}

export const orderHandlers = [
  http.post('/api/orders', ({ request }) =>
    simulate(async (): Promise<Order> => {
      const parsed = createOrderSchema.safeParse(await request.json().catch(() => null))
      if (!parsed.success) throw new HttpError(422, 'Some order details are missing or invalid.')
      const input = parsed.data

      if (input.payment.method === 'card' && input.payment.cardLast4 === '0002') {
        throw new HttpError(402, 'Your card was declined. This is the demo decline card: try 4242 4242 4242 4242 instead.')
      }

      // Prices always come from the catalogue, never from the client.
      const lines: CartLine[] = input.items.map((item) => {
        const product = getProductById(item.productId)
        if (!product) throw new HttpError(409, 'One of the items in your bag is no longer available.')
        if (stockFor(product, item.size) < item.quantity) {
          throw new HttpError(409, `Sorry, only ${stockFor(product, item.size)} of ${product.name} (${item.size}) left in stock.`)
        }
        const image = product.images[0]
        return {
          id: makeLineId(product.id, item.size, item.color),
          productId: product.id,
          slug: product.slug,
          name: product.name,
          unitPrice: product.price,
          imageKey: image?.key ?? product.slug,
          imageAlt: image?.alt ?? product.name,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          maxQuantity: stockFor(product, item.size),
        }
      })

      const totals = computeTotals(lines, { deliveryMethod: input.deliveryMethod, promoCode: input.promoCode })
      const existing = getOrders()
      const order: Order = {
        id: `ord-${crypto.randomUUID()}`,
        number: generateOrderNumber(new Set(existing.map((o) => o.number))),
        createdAt: new Date().toISOString(),
        status: 'processing',
        customerEmail: input.contactEmail.toLowerCase(),
        shipping: input.shipping,
        deliveryMethod: input.deliveryMethod,
        payment: {
          method: input.payment.method,
          label:
            input.payment.method === 'card'
              ? `${input.payment.cardBrand ?? 'Card'} ending ${input.payment.cardLast4 ?? '••••'}`
              : 'Cash on Delivery',
        },
        items: lines.map((line) => ({
          productId: line.productId,
          slug: line.slug,
          name: line.name,
          imageKey: line.imageKey,
          imageAlt: line.imageAlt,
          size: line.size,
          color: line.color,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
        })),
        subtotal: totals.subtotal,
        discount: totals.discount,
        ...(totals.promo ? { promoCode: totals.promo.code } : {}),
        shippingCost: totals.shipping,
        total: totals.total,
      }
      saveOrder(order)
      if (input.newsletterOptIn) addSubscriber(order.customerEmail)
      return order
    }),
  ),

  http.get('/api/orders', ({ request }) =>
    simulate(() => {
      const user = userFromRequest(request)
      const items = getOrders()
        .filter((order) => order.customerEmail === user.email)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return { items }
    }),
  ),

  http.get('/api/orders/:id', ({ params }) =>
    simulate(() => {
      const order = getOrders().find((o) => o.id === String(params.id))
      if (!order) throw new HttpError(404, 'We couldn’t find that order.')
      return { order }
    }),
  ),
]
