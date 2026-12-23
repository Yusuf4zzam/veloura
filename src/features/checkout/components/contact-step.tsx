import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { useAuthStore } from '@/features/account/store'
import { CheckboxField, Form, FormField, TextField } from '@/shared/ui/form'
import { contactSchema, type ContactValues } from '../schemas'
import { useCheckoutStore } from '../store'
import { StepActions } from './step-actions'

export function ContactStep() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.session?.user)
  const contact = useCheckoutStore((state) => state.contact)
  const setContact = useCheckoutStore((state) => state.setContact)
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: contact ?? { email: user?.email ?? '', newsletter: false },
  })

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => {
          setContact(values)
          navigate('/checkout/shipping')
        })}
        aria-labelledby="step-heading"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="step-heading" className="text-3xl">Contact information</h2>
          {!user ? <p className="text-[0.8125rem] text-stone">Have an account? <Link to="/sign-in?next=/checkout" className="text-ink underline underline-offset-4">Sign in</Link></p> : null}
        </div>
        <div className="mt-8 space-y-5">
          <TextField label="Email" type="email" autoComplete="email" hint="We’ll send your order confirmation here." error={form.formState.errors.email?.message} {...form.register('email')} />
          <FormField
            control={form.control}
            name="newsletter"
            render={({ field }) => (
              <CheckboxField
                label="Email me news and offers"
                name={field.name}
                ref={field.ref}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
              />
            )}
          />
        </div>
        <StepActions backTo="/cart" backLabel="Return to bag" submitLabel="Continue to shipping" />
      </form>
    </Form>
  )
}
