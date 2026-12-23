import { Link, Navigate, Outlet, useParams } from 'react-router'
import { useCartStore } from '@/features/cart/store'
import { useSeo } from '@/shared/hooks/use-seo'
import { cn } from '@/shared/lib/cn'
import { Logo } from '@/shared/layout/logo'
import { Toaster } from '@/shared/ui/toaster'
import { CheckoutSummary } from '../components/checkout-summary'
import { CHECKOUT_STEPS, completedSteps, STEP_LABELS, useCheckoutStore, type CheckoutStep } from '../store'

function Stepper({ current }: { current: CheckoutStep | undefined }) {
  const draft = useCheckoutStore()
  const done = completedSteps(draft)
  return (
    <nav aria-label="Checkout progress" className="container-v">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] uppercase tracking-[0.14em]">
        {CHECKOUT_STEPS.map((step, index) => {
          const isCurrent = step === current
          const reachable = !isCurrent && index < CHECKOUT_STEPS.indexOf(current ?? 'contact') && done[step]
          return (
            <li key={step} className="flex items-center gap-2">
              {reachable ? (
                <Link to={`/checkout/${step}`} className="inline-flex min-h-11 items-center text-ink underline underline-offset-4">{STEP_LABELS[step]}</Link>
              ) : (
                <span aria-current={isCurrent ? 'step' : undefined} className={cn('inline-flex min-h-11 items-center', isCurrent ? 'font-medium text-ink' : 'text-stone')}>{STEP_LABELS[step]}</span>
              )}
              {index < CHECKOUT_STEPS.length - 1 ? <span aria-hidden className="text-sand">/</span> : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function CheckoutLayout() {
  useSeo({ title: 'Checkout', noindex: true })
  const lines = useCartStore((state) => state.lines)
  const completing = useCheckoutStore((state) => state.completing)
  const { step } = useParams()
  const current = CHECKOUT_STEPS.find((s) => s === step)

  if (lines.length === 0 && !completing) return <Navigate to="/cart" replace />

  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-line bg-paper">
        <div className="container-v relative flex h-[4.5rem] items-center justify-center">
          <Link to="/cart" className="absolute left-5 text-[0.75rem] uppercase tracking-[0.14em] underline-offset-4 hover:underline md:left-8 xl:left-12">Back<span className="max-sm:sr-only">{' '}to bag</span></Link>
          <Logo />
        </div>
      </header>
      <main id="main" className="grid lg:min-h-[calc(100dvh-4.5625rem)] lg:grid-cols-[1fr_28rem] xl:grid-cols-[1fr_32rem]">
        <h1 className="sr-only">Checkout</h1>
        <div className="order-2 lg:order-1">
          <div className="mx-auto max-w-2xl pb-20 pt-6 lg:ml-auto lg:mr-0 lg:pl-8 lg:pr-12 xl:pr-20">
            <Stepper current={current} />
            <div className="container-v mt-6 lg:px-0 lg:pl-5 xl:pl-0"><Outlet /></div>
          </div>
        </div>
        <div className="order-1 lg:order-2 lg:border-l lg:border-line lg:bg-white"><CheckoutSummary /></div>
      </main>
      <Toaster />
    </div>
  )
}
