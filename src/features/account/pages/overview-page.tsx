import { Link } from 'react-router'
import { OrderStatusBadge } from '@/features/orders/components'
import { useOrders } from '@/features/orders/queries'
import { formatDate, formatPrice } from '@/shared/lib/format'
import { ErrorState } from '@/shared/ui/error-state'
import { Skeleton } from '@/shared/ui/skeleton'
import { useAuthStore } from '../store'

export function OverviewPage() {
  const user = useAuthStore((state) => state.session?.user)
  const orders = useOrders()
  if (!user) return null
  const latest = orders.data?.items[0]

  return (
    <div className="space-y-12">
      <section aria-labelledby="hello">
        <h2 id="hello" className="text-4xl">Hello, {user.firstName}</h2>
        <p className="mt-2 text-stone">Member since {formatDate(user.createdAt)}.</p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="latest-order" className="border border-line bg-white p-6">
          <h3 id="latest-order" className="eyebrow mb-4">Latest order</h3>
          {orders.isPending ? (
            <div className="space-y-3" role="status" aria-label="Loading latest order"><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-28" /></div>
          ) : orders.isError ? (
            <ErrorState error={orders.error} title="Couldn’t load orders" onRetry={() => void orders.refetch()} />
          ) : latest ? (
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-2xl">{latest.number}</p>
                <OrderStatusBadge status={latest.status} />
              </div>
              <p className="mt-1 text-[0.875rem] text-stone">{formatDate(latest.createdAt)} · {formatPrice(latest.total)}</p>
              <Link to={`/account/orders/${latest.id}`} className="mt-5 inline-flex min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px]">View order</Link>
            </div>
          ) : (
            <p className="text-stone">You haven’t placed any orders yet. <Link to="/shop" className="underline underline-offset-4">Start shopping</Link></p>
          )}
        </section>

        <section aria-labelledby="details" className="border border-line bg-white p-6">
          <h3 id="details" className="eyebrow mb-4">Your details</h3>
          <p className="font-display text-2xl">{user.firstName} {user.lastName}</p>
          <p className="mt-1 text-[0.875rem] text-stone">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
          <Link to="/account/profile" className="mt-5 inline-flex min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px]">Edit profile</Link>
        </section>
      </div>
    </div>
  )
}
