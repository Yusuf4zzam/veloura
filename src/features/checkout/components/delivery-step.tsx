import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { DELIVERY_METHODS, shippingFor } from '@/features/cart/domain'
import { useCartTotals } from '@/features/cart/hooks'
import { formatPrice } from '@/shared/lib/format'
import { RadioCard } from '@/shared/ui/form'
import { deliverySchema, type DeliveryValues } from '../schemas'
import { useCheckoutStore } from '../store'
import { StepActions } from './step-actions'

export function DeliveryStep() {
  const navigate = useNavigate()
  const delivery = useCheckoutStore((state) => state.delivery)
  const setDelivery = useCheckoutStore((state) => state.setDelivery)
  const totals = useCartTotals()
  const form = useForm<DeliveryValues>({ resolver: zodResolver(deliverySchema), defaultValues: delivery })

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => {
        setDelivery(values)
        navigate('/checkout/payment')
      })}
      aria-labelledby="step-heading"
    >
      <h2 id="step-heading" className="text-3xl">Delivery method</h2>
      <fieldset className="mt-8">
        <legend className="sr-only">Choose a delivery method</legend>
        <div className="space-y-3">
          {DELIVERY_METHODS.map((method) => {
            const cost = shippingFor(method, totals.subtotal - totals.discount, totals.promo)
            return (
              <RadioCard
                key={method.id}
                value={method.id}
                title={method.label}
                description={method.eta}
                aside={cost === 0 ? 'Free' : formatPrice(cost)}
                // Persist immediately so the order summary reflects the choice before continuing.
                {...form.register('method', {
                  onChange: (event: { target: { value: string } }) => {
                    const parsed = deliverySchema.safeParse({ method: event.target.value })
                    if (parsed.success) setDelivery(parsed.data)
                  },
                })}
              />
            )
          })}
        </div>
      </fieldset>
      <StepActions backTo="/checkout/shipping" submitLabel="Continue to payment" />
    </form>
  )
}
