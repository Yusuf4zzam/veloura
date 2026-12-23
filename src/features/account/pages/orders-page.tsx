import { Package } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { OrderStatusBadge } from '@/features/orders/components'
import { useOrders } from '@/features/orders/queries'
import { formatDate, formatPrice, pluralize } from '@/shared/lib/format'
import { buttonVariants } from '@/shared/ui/button-variants'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { Pagination } from '@/shared/ui/pagination'
import { Skeleton } from '@/shared/ui/skeleton'
import { ProductImage } from '@/shared/ui/product-image'

const PAGE_SIZE = 5

export function OrdersPage() {
  const [params] = useSearchParams()
  const orders = useOrders()
  const requested = Number(params.get('page')) || 1

  return (
    <section aria-labelledby="orders-heading">
      <h2 id="orders-heading" className="text-4xl">Order history</h2>
      {orders.isPending ? (
        <div className="mt-8 space-y-4" role="status" aria-label="Loading orders">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 w-full" />)}</div>
      ) : orders.isError ? (
        <ErrorState error={orders.error} title="We couldn’t load your orders" onRetry={() => void orders.refetch()} />
      ) : orders.data.items.length === 0 ? (
        <EmptyState icon={<Package className="size-12" strokeWidth={1} aria-hidden />} title="No orders yet" description="When you place an order it will appear here." action={<Link to="/shop" className={buttonVariants({})}>Start shopping</Link>} />
      ) : (
        (() => {
          const items = orders.data.items
          const pageCount = Math.ceil(items.length / PAGE_SIZE)
          const page = Math.min(Math.max(1, requested), pageCount)
          const visible = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
          return (
            <>
              <p className="mt-2 text-stone">{pluralize(items.length, 'order')}</p>
              <ul className="mt-8 space-y-4">
                {visible.map((order) => (
                  <li key={order.id} className="border border-line bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-2xl">{order.number}</p>
                        <p className="mt-0.5 text-[0.8125rem] text-stone">Placed {formatDate(order.createdAt)} · {pluralize(order.items.reduce((n, i) => n + i.quantity, 0), 'item')}</p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <div className="mt-5 flex items-end justify-between gap-4">
                      <ul className="flex gap-2" aria-label="Items in this order">
                        {order.items.slice(0, 4).map((item) => (
                          <li key={`${item.productId}-${item.size}`} className="w-14"><ProductImage imageKey={item.imageKey} alt={item.name} sizes="56px" /></li>
                        ))}
                      </ul>
                      <div className="text-right">
                        <p className="text-[0.9375rem] font-medium">{formatPrice(order.total)}</p>
                        <Link to={`/account/orders/${order.id}`} aria-label={`View order ${order.number}`} className="mt-1 inline-flex min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px]">View order</Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination page={page} pageCount={pageCount} hrefFor={(p) => `/account/orders?page=${p}`} />
            </>
          )
        })()
      )}
    </section>
  )
}
