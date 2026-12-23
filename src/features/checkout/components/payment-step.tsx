import { zodResolver } from '@hookform/resolvers/zod'
import { Info } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { Form, FormField, RadioCard, TextField } from '@/shared/ui/form'
import { RadioGroup } from '@/shared/ui/radio-group'
import { formatCardNumber, formatExpiry } from '../format'
import { paymentSchema, type PaymentValues } from '../schemas'
import { EMPTY_PAYMENT, useCheckoutStore } from '../store'
import { StepActions } from './step-actions'

export function PaymentStep() {
  const navigate = useNavigate()
  const payment = useCheckoutStore((state) => state.payment)
  const setPayment = useCheckoutStore((state) => state.setPayment)
  const form = useForm<PaymentValues>({ resolver: zodResolver(paymentSchema), defaultValues: payment ?? EMPTY_PAYMENT })
  const method = useWatch({ control: form.control, name: 'method' })
  const { errors } = form.formState

  const cardNumber = form.register('cardNumber')
  const expiry = form.register('expiry')

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => {
          setPayment(values)
          navigate('/checkout/review')
        })}
        aria-labelledby="step-heading"
      >
        <h2 id="step-heading" className="text-3xl">Payment</h2>
        <div className="mt-6 flex gap-3 border border-line bg-sand-soft/60 p-4 text-[0.8125rem]" role="note">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            <strong className="font-medium">Demo checkout.</strong> No real payment is taken and card details are never stored. Use the fictional card <code className="font-mono">4242 4242 4242 4242</code> with any future expiry and any 3-digit code, or <code className="font-mono">4000 0000 0000 0002</code> to simulate a declined card.
          </p>
        </div>

        <FormField
          control={form.control}
          name="method"
          render={({ field }) => (
            <RadioGroup aria-label="Payment method" name={field.name} value={field.value} onValueChange={field.onChange} className="mt-8 space-y-3">
              <RadioCard value="cod" title="Cash on delivery" description="Pay in cash when your order arrives." />
              <RadioCard value="card" title="Credit or debit card" description="Demo card form" />
            </RadioGroup>
          )}
        />

        {method === 'card' ? (
          <div className="mt-6 grid gap-5 border border-line bg-white p-5 sm:grid-cols-2">
            <TextField wrapperClassName="sm:col-span-2" label="Name on card" autoComplete="cc-name" error={errors.cardName?.message} {...form.register('cardName')} />
            <TextField
              wrapperClassName="sm:col-span-2"
              label="Card number"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="4242 4242 4242 4242"
              error={errors.cardNumber?.message}
              {...cardNumber}
              onChange={(event) => {
                event.target.value = formatCardNumber(event.target.value)
                void cardNumber.onChange(event)
              }}
            />
            <TextField
              label="Expiry (MM/YY)"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="12/34"
              error={errors.expiry?.message}
              {...expiry}
              onChange={(event) => {
                event.target.value = formatExpiry(event.target.value)
                void expiry.onChange(event)
              }}
            />
            <TextField label="Security code" inputMode="numeric" autoComplete="cc-csc" maxLength={4} placeholder="123" error={errors.cvc?.message} {...form.register('cvc')} />
          </div>
        ) : null}

        <StepActions backTo="/checkout/delivery" submitLabel="Review order" />
      </form>
    </Form>
  )
}
