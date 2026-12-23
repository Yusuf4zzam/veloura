import { Link, useNavigate } from 'react-router'
import { DELIVERY_METHODS } from '@/features/cart/domain'
import { useCartStore } from '@/features/cart/store'
import { useCreateOrder } from '@/features/orders/queries'
import type { CreateOrderInput } from '@/features/orders/types'
import { ApiError } from '@/shared/lib/api'
import { Button } from '@/shared/ui/button'
import { cardBrand } from '../schemas'
import { useCheckoutStore } from '../store'

function Row({ label, children, to }: { label: string; children: React.ReactNode; to: string }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-line py-5">
      <div className="flex gap-6">
        <dt className="w-24 shrink-0 text-[0.8125rem] text-stone">{label}</dt>
        <dd className="text-[0.9375rem]">{children}</dd>
      </div>
      <Link to={to} aria-label={`Change ${label.toLowerCase()}`} className="inline-flex min-h-11 items-center text-[0.8125rem] underline underline-offset-4">Change</Link>
    </div>
  )
}

export function ReviewStep() {
  const navigate = useNavigate()
  const draft = useCheckoutStore()
  const lines = useCartStore((state) => state.lines)
  const promoCode = useCartStore((state) => state.promoCode)
  const clearCart = useCartStore((state) => state.clear)
  const createOrder = useCreateOrder()
  const { contact, shipping, payment, delivery } = draft
  if (!contact || !shipping || !payment) return null

  const method = DELIVERY_METHODS.find((m) => m.id === delivery.method)
  const digits = payment.cardNumber.replace(/\s+/g, '')

  const placeOrder = () => {
    const input: CreateOrderInput = {
      contactEmail: contact.email,
      newsletterOptIn: contact.newsletter,
      shipping: { ...shipping, ...(shipping.address2 ? {} : { address2: undefined as never }) },
      deliveryMethod: delivery.method,
      payment:
        payment.method === 'card'
          ? { method: 'card', cardBrand: cardBrand(digits), cardLast4: digits.slice(-4) }
          : { method: 'cod' },
      items: lines.map((line) => ({ productId: line.productId, size: line.size, color: line.color, quantity: line.quantity })),
      ...(promoCode ? { promoCode } : {}),
    }
    createOrder.mutate(input, {
      onSuccess: (order) => {
        // Flag first so the checkout layout does not bounce to /cart when the bag empties.
        draft.setCompleting(true)
        navigate(`/order-confirmation/${order.id}`, { replace: true })
        clearCart()
      },
    })
  }

  const error = createOrder.error
  const errorMessage = error instanceof ApiError ? error.message : error ? 'We couldn’t place your order. Please try again.' : undefined

  return (
    <section aria-labelledby="step-heading">
      <h2 id="step-heading" className="text-3xl">Review your order</h2>
      <dl className="mt-8 border-t border-line">
        <Row label="Contact" to="/checkout/contact">{contact.email}</Row>
        <Row label="Ship to" to="/checkout/shipping">
          <address className="not-italic">
            {shipping.firstName} {shipping.lastName}, {shipping.address1}{shipping.address2 ? `, ${shipping.address2}` : ''}, {shipping.city}, {shipping.region} {shipping.postcode}, {shipping.country}
          </address>
        </Row>
        <Row label="Delivery" to="/checkout/delivery">{method?.label} · {method?.eta}</Row>
        <Row label="Payment" to="/checkout/payment">
          {payment.method === 'card' ? `${cardBrand(digits)} ending ${digits.slice(-4)}` : 'Cash on delivery'}
        </Row>
      </dl>

      {errorMessage ? (
        <p role="alert" className="mt-8 border border-brick bg-white p-4 text-[0.875rem] text-brick">{errorMessage}</p>
      ) : null}

      <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/checkout/payment" className="inline-flex h-12 items-center justify-center px-7 text-[0.75rem] font-medium uppercase tracking-[0.14em] hover:bg-sand-soft">Back</Link>
        <Button size="lg" onClick={placeOrder} loading={createOrder.isPending} className="sm:min-w-56">Place order</Button>
      </div>
      <p className="mt-4 text-[0.75rem] text-stone">By placing this demo order you agree it is fictional: nothing is charged or shipped.</p>
    </section>
  )
}
