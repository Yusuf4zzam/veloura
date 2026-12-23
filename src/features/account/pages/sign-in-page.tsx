import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { useSeo } from '@/shared/hooks/use-seo'
import { ApiError } from '@/shared/lib/api'
import { Button } from '@/shared/ui/button'
import { TextField } from '@/shared/ui/form'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../demo-credentials'
import { useSignIn } from '../queries'
import { useAuthStore } from '../store'
import { AuthShell } from './auth-shell'

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})
type Values = z.infer<typeof schema>

/** Only same-site relative paths are accepted as a post-login destination. */
function safeNext(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/account'
}

export function SignInPage() {
  useSeo({ title: 'Sign in', noindex: true })
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const signedIn = useAuthStore((state) => state.session !== null)
  const signIn = useSignIn()
  const next = safeNext(params.get('next'))
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } })

  if (signedIn && !signIn.isPending) return <Navigate to={next} replace />

  const onSubmit = form.handleSubmit((values) => signIn.mutate(values, { onSuccess: () => navigate(next, { replace: true }) }))
  const serverError = signIn.error instanceof ApiError ? signIn.error.message : signIn.isError ? 'Something went wrong. Please try again.' : undefined

  return (
    <AuthShell
      title="Sign in"
      intro="Welcome back. Sign in to view your orders and details."
      footer={<>New to Veloura? <Link to={`/register${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-medium text-ink underline underline-offset-4">Create an account</Link></>}
    >
      <div className="mb-8 border border-line bg-sand-soft/60 p-4 text-[0.8125rem]">
        <p className="font-medium">Demo account</p>
        <p className="mt-1 text-ink-soft">Authentication is simulated and stored in your browser only.</p>
        <p className="mt-2 text-ink-soft">Email: <code className="font-mono">{DEMO_EMAIL}</code><br />Password: <code className="font-mono">{DEMO_PASSWORD}</code></p>
        <button
          type="button"
          onClick={() => form.reset({ email: DEMO_EMAIL, password: DEMO_PASSWORD })}
          className="mt-3 min-h-11 text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-4"
        >
          Fill demo credentials
        </button>
      </div>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <TextField label="Email" type="email" autoComplete="email" error={form.formState.errors.email?.message} {...form.register('email')} />
        <TextField label="Password" type="password" autoComplete="current-password" error={form.formState.errors.password?.message} {...form.register('password')} />
        {serverError ? <p role="alert" className="text-[0.875rem] text-brick">{serverError}</p> : null}
        <Button type="submit" size="lg" block loading={signIn.isPending}>Sign in</Button>
      </form>
    </AuthShell>
  )
}
