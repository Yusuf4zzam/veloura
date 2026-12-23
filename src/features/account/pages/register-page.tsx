import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { useSeo } from '@/shared/hooks/use-seo'
import { ApiError } from '@/shared/lib/api'
import { Button } from '@/shared/ui/button'
import { TextField } from '@/shared/ui/form'
import { useRegister } from '../queries'
import { useAuthStore } from '../store'
import { AuthShell } from './auth-shell'

const schema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name'),
  lastName: z.string().trim().min(1, 'Enter your last name'),
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters'),
})
type Values = z.infer<typeof schema>

export function RegisterPage() {
  useSeo({ title: 'Create account', noindex: true })
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const signedIn = useAuthStore((state) => state.session !== null)
  const register = useRegister()
  const next = params.get('next')?.startsWith('/') && !params.get('next')?.startsWith('//') ? (params.get('next') as string) : '/account'
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { firstName: '', lastName: '', email: '', password: '' } })

  if (signedIn && !register.isPending) return <Navigate to={next} replace />

  const onSubmit = form.handleSubmit((values) =>
    register.mutate(values, {
      onSuccess: ({ user }) => {
        toast.success(`Welcome to Veloura, ${user.firstName}`)
        navigate(next, { replace: true })
      },
      onError: (error) => {
        if (error instanceof ApiError && error.fieldErrors?.email) form.setError('email', { message: error.fieldErrors.email })
      },
    }),
  )
  const serverError = register.error instanceof ApiError && !register.error.fieldErrors ? register.error.message : undefined

  return (
    <AuthShell
      title="Create account"
      intro="Save your details and track your orders. This is a demo, so no real account is created."
      footer={<>Already have an account? <Link to="/sign-in" className="font-medium text-ink underline underline-offset-4">Sign in</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="First name" autoComplete="given-name" error={form.formState.errors.firstName?.message} {...form.register('firstName')} />
          <TextField label="Last name" autoComplete="family-name" error={form.formState.errors.lastName?.message} {...form.register('lastName')} />
        </div>
        <TextField label="Email" type="email" autoComplete="email" error={form.formState.errors.email?.message} {...form.register('email')} />
        <TextField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters. Don’t reuse a real password: this is a demo." error={form.formState.errors.password?.message} {...form.register('password')} />
        {serverError ? <p role="alert" className="text-[0.875rem] text-brick">{serverError}</p> : null}
        <Button type="submit" size="lg" block loading={register.isPending}>Create account</Button>
      </form>
    </AuthShell>
  )
}
