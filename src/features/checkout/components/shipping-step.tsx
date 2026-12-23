import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useAuthStore } from '@/features/account/store'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, TextField } from '@/shared/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { COUNTRIES, shippingSchema, type ShippingValues } from '../schemas'
import { useCheckoutStore } from '../store'
import { StepActions } from './step-actions'

export function ShippingStep() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.session?.user)
  const shipping = useCheckoutStore((state) => state.shipping)
  const setShipping = useCheckoutStore((state) => state.setShipping)
  const form = useForm<ShippingValues>({
    resolver: zodResolver(shippingSchema),
    defaultValues: shipping ?? {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      address1: '',
      address2: '',
      city: '',
      region: '',
      postcode: '',
      country: 'United States',
      phone: user?.phone ?? '',
    },
  })
  const { errors } = form.formState

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => {
          setShipping(values)
          navigate('/checkout/delivery')
        })}
        aria-labelledby="step-heading"
      >
        <h2 id="step-heading" className="text-3xl">Shipping address</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <TextField label="First name" autoComplete="given-name" error={errors.firstName?.message} {...form.register('firstName')} />
          <TextField label="Last name" autoComplete="family-name" error={errors.lastName?.message} {...form.register('lastName')} />
          <TextField wrapperClassName="sm:col-span-2" label="Address" autoComplete="address-line1" error={errors.address1?.message} {...form.register('address1')} />
          <TextField wrapperClassName="sm:col-span-2" label="Apartment, suite, etc." autoComplete="address-line2" optional error={errors.address2?.message} {...form.register('address2')} />
          <TextField label="City" autoComplete="address-level2" error={errors.city?.message} {...form.register('city')} />
          <TextField label="State / region" autoComplete="address-level1" error={errors.region?.message} {...form.register('region')} />
          <TextField label="Postcode" autoComplete="postal-code" error={errors.postcode?.message} {...form.register('postcode')} />
          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Country</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} name={field.name} autoComplete="country-name">
                  <FormControl>
                    <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {COUNTRIES.map((country) => (
                      <SelectItem key={country} value={country}>{country}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <TextField wrapperClassName="sm:col-span-2" label="Phone" type="tel" autoComplete="tel" optional hint="For delivery updates only." error={errors.phone?.message} {...form.register('phone')} />
        </div>
        <StepActions backTo="/checkout/contact" submitLabel="Continue to delivery" />
      </form>
    </Form>
  )
}
