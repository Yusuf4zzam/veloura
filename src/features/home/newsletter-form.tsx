import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { api, ApiError } from '@/shared/lib/api'
import { Button } from '@/shared/ui/button'
import { TextField } from '@/shared/ui/form'

const schema = z.object({ email: z.email('Enter a valid email address') })
type Values = z.infer<typeof schema>

interface NewsletterResponse {
  status: 'subscribed' | 'already-subscribed'
  email: string
}

export function NewsletterForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '' } })
  const subscribe = useMutation({
    mutationFn: (values: Values) => api<NewsletterResponse>('/newsletter', { method: 'POST', body: values }),
    onSuccess: () => form.reset(),
  })

  if (subscribe.isSuccess) {
    return (
      <div role="status" className="flex items-start gap-3 border border-ink bg-white p-5">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-moss" aria-hidden />
        <div>
          <p className="font-medium">{subscribe.data.status === 'already-subscribed' ? 'You’re already on the list' : 'Welcome to Veloura'}</p>
          <p className="mt-1 text-[0.875rem] text-stone">
            {subscribe.data.status === 'already-subscribed'
              ? `${subscribe.data.email} is already subscribed. Nothing more to do.`
              : `We’ve added ${subscribe.data.email}. Use code WELCOME10 for 10% off your first order.`}
          </p>
        </div>
      </div>
    )
  }

  const serverMessage = subscribe.error instanceof ApiError ? subscribe.error.message : subscribe.isError ? 'Something went wrong. Please try again.' : undefined

  return (
    <form onSubmit={form.handleSubmit((values) => subscribe.mutate(values))} noValidate aria-label="Newsletter signup">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <TextField
          wrapperClassName="flex-1"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />
        <Button type="submit" size="md" loading={subscribe.isPending} className="sm:mt-[1.875rem]">
          Subscribe
        </Button>
      </div>
      {serverMessage ? <p role="alert" className="mt-3 text-[0.8125rem] text-brick">{serverMessage}</p> : null}
      <p className="mt-3 text-[0.75rem] text-stone">By subscribing you agree to receive Veloura emails. This is a demo: nothing is actually sent.</p>
    </form>
  )
}
