import { CheckCircle2 } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { useAuthStore } from '@/features/account/store'
import { OrderFacts, OrderItems, OrderTotalsList } from '@/features/orders/components'
import { useOrder } from '@/features/orders/queries'
import { DELIVERY_METHODS } from '@/features/cart/domain'
import { useSeo } from '@/shared/hooks/use-seo'
import { ApiError } from '@/shared/lib/api'
import { buttonVariants } from '@/shared/ui/button-variants'
import { ErrorState } from '@/shared/ui/error-state'
import { Skeleton } from '@/shared/ui/skeleton'
import { useCheckoutStore } from '../store'

export function ConfirmationPage() {
  const { id = '' } = useParams()
  const query = useOrder(id)
  const signedIn = useAuthStore((state) => state.session !== null)
  const reset = useCheckoutStore((state) => state.reset)
  useSeo({ title: 'Order confirmed', noindex: true })

  // The order exists now: drop the checkout draft (and the "completing" flag).
  useEffect(() => reset(), [reset])

  if (query.isPending) return <div className="container-v py-16" role="status" aria-label="Loading your order"><Skeleton className="mx-auto h-48 max-w-2xl" /></div>
  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404
    return <div className="container-v py-16"><ErrorState error={query.error} title={notFound ? 'We couldn’t find that order' : 'We couldn’t load your order'} {...(notFound ? {} : { onRetry: () => void query.refetch() })} /></div>
  }

  const { order } = query.data
  const delivery = DELIVERY_METHODS.find((m) => m.id === order.deliveryMethod)

  return (
    <div className="container-v py-12 lg:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <CheckCircle2 className="mx-auto size-12 text-moss" strokeWidth={1.2} aria-hidden />
          <h1 className="mt-6 text-5xl lg:text-6xl">Thank you, {order.shipping.firstName}</h1>
          <p className="mt-4 text-stone">Your demo order has been placed. A confirmation would be sent to <strong className="font-medium text-ink">{order.customerEmail}</strong>.</p>
          <p className="mt-8 text-[0.8125rem] uppercase tracking-[0.16em] text-stone">Order number</p>
          <p data-testid="order-number" className="mt-1 font-display text-4xl">{order.number}</p>
          <p className="mt-3 text-[0.875rem] text-stone">{delivery?.label}: {delivery?.eta}</p>
        </div>

        <div className="mt-14"><OrderItems order={order} /></div>
        <div className="mt-8 max-w-sm sm:ml-auto"><OrderTotalsList order={order} /></div>
        <div className="mt-12 border-t border-line pt-8"><OrderFacts order={order} /></div>

        <div className="mt-14 flex flex-wrap justify-center gap-3">
          <Link to="/shop" className={buttonVariants({ size: 'lg' })}>Continue shopping</Link>
          {signedIn ? <Link to="/account/orders" className={buttonVariants({ size: 'lg', variant: 'outline' })}>View order history</Link> : <Link to="/sign-in?next=/account/orders" className={buttonVariants({ size: 'lg', variant: 'outline' })}>Sign in to track orders</Link>}
        </div>
      </div>
    </div>
  )
}
