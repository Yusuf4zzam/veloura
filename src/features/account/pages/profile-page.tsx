import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/shared/ui/button'
import { TextField } from '@/shared/ui/form'
import { ApiError } from '@/shared/lib/api'
import { useUpdateProfile } from '../queries'
import { useAuthStore } from '../store'

const schema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name'),
  lastName: z.string().trim().min(1, 'Enter your last name'),
  phone: z.string().trim().refine((v) => v === '' || /^\+?[0-9 ()-]{7,20}$/.test(v), 'Enter a valid phone number').optional(),
})
type Values = z.infer<typeof schema>

export function ProfilePage() {
  const user = useAuthStore((state) => state.session?.user)
  const update = useUpdateProfile()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: user?.firstName ?? '', lastName: user?.lastName ?? '', phone: user?.phone ?? '' },
  })
  if (!user) return null

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(
      { firstName: values.firstName, lastName: values.lastName, phone: values.phone },
      { onSuccess: () => toast.success('Profile updated') },
    ),
  )

  return (
    <section aria-labelledby="profile-heading" className="max-w-xl">
      <h2 id="profile-heading" className="text-4xl">Profile details</h2>
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="First name" autoComplete="given-name" error={form.formState.errors.firstName?.message} {...form.register('firstName')} />
          <TextField label="Last name" autoComplete="family-name" error={form.formState.errors.lastName?.message} {...form.register('lastName')} />
        </div>
        <TextField label="Email" type="email" value={user.email} readOnly disabled hint="Email can’t be changed in this demo." />
        <TextField label="Phone" type="tel" autoComplete="tel" optional error={form.formState.errors.phone?.message} {...form.register('phone')} />
        {update.isError ? <p role="alert" className="text-[0.875rem] text-brick">{update.error instanceof ApiError ? update.error.message : 'Something went wrong. Please try again.'}</p> : null}
        <Button type="submit" loading={update.isPending}>Save changes</Button>
      </form>
    </section>
  )
}
