import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { DELIVERY_METHODS, shippingFor } from '@/features/cart/domain'
import { useCartTotals } from '@/features/cart/hooks'
import { formatPrice } from '@/shared/lib/format'
import { Form, FormField, RadioCard } from '@/shared/ui/form'
import { RadioGroup } from '@/shared/ui/radio-group'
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
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => {
          setDelivery(values)
          navigate('/checkout/payment')
        })}
        aria-labelledby="step-heading"
      >
        <h2 id="step-heading" className="text-3xl">Delivery method</h2>
        <FormField
          control={form.control}
          name="method"
          render={({ field }) => (
            <RadioGroup
              aria-label="Choose a delivery method"
              name={field.name}
              value={field.value}
              className="mt-8 space-y-3"
              onValueChange={(value) => {
                field.onChange(value)
                // Persist immediately so the order summary reflects the choice before continuing.
                const parsed = deliverySchema.safeParse({ method: value })
                if (parsed.success) setDelivery(parsed.data)
              }}
            >
              {DELIVERY_METHODS.map((method) => {
                const cost = shippingFor(method, totals.subtotal - totals.discount, totals.promo)
                return <RadioCard key={method.id} value={method.id} title={method.label} description={method.eta} aside={cost === 0 ? 'Free' : formatPrice(cost)} />
              })}
            </RadioGroup>
          )}
        />
        <StepActions backTo="/checkout/shipping" submitLabel="Continue to payment" />
      </form>
    </Form>
  )
}
