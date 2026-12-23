import { Link, useParams } from 'react-router'
import { OrderFacts, OrderItems, OrderStatusBadge, OrderTotalsList } from '@/features/orders/components'
import { useOrder } from '@/features/orders/queries'
import { ApiError } from '@/shared/lib/api'
import { formatDate } from '@/shared/lib/format'
import { Breadcrumbs } from '@/shared/ui/breadcrumbs'
import { ErrorState } from '@/shared/ui/error-state'
import { Skeleton } from '@/shared/ui/skeleton'
import { useAuthStore } from '../store'

export function OrderDetailPage() {
  const { id = '' } = useParams()
  const email = useAuthStore((state) => state.session?.user.email)
  const query = useOrder(id)

  if (query.isPending) return <div role="status" aria-label="Loading order" className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64 w-full" /></div>
  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404
    return <ErrorState error={query.error} title={notFound ? 'Order not found' : 'We couldn’t load this order'} {...(notFound ? {} : { onRetry: () => void query.refetch() })} />
  }

  const { order } = query.data
  // Orders belong to an email address: do not show another customer's order inside the account area.
  if (order.customerEmail !== email) return <ErrorState title="Order not found" error={new ApiError(404, 'We couldn’t find that order in your account.')} />

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Account', to: '/account' }, { label: 'Orders', to: '/account/orders' }, { label: order.number }]} />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-4xl">Order {order.number}</h2>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-2 text-stone">Placed {formatDate(order.createdAt)}</p>

      <div className="mt-8"><OrderItems order={order} /></div>
      <div className="mt-8 max-w-sm sm:ml-auto"><OrderTotalsList order={order} /></div>
      <div className="mt-12 border-t border-line pt-8"><OrderFacts order={order} /></div>
      <Link to="/account/orders" className="mt-10 inline-flex min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px]">Back to all orders</Link>
    </div>
  )
}
