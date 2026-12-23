import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { useSeo } from '@/shared/hooks/use-seo'
import { buttonVariants } from '@/shared/ui/button-variants'
import { Breadcrumbs } from '@/shared/ui/breadcrumbs'
import { EmptyState } from '@/shared/ui/empty-state'
import { pluralize } from '@/shared/lib/format'
import { CartLineItem } from './components/cart-line-item'
import { FreeShippingProgress } from './components/free-shipping-progress'
import { OrderTotals } from './components/order-totals'
import { PromoForm } from './components/promo-form'
import { useCartTotals } from './hooks'
import { useCartStore } from './store'

export function CartPage() {
  useSeo({ title: 'Your bag', noindex: true })
  const lines = useCartStore((state) => state.lines)
  const totals = useCartTotals()

  if (lines.length === 0) {
    return (
      <div className="container-v py-16 lg:py-24">
        <EmptyState
          headingLevel={1}
          icon={<ShoppingBag className="size-12" strokeWidth={1} aria-hidden />}
          title="Your bag is empty"
          description="Pieces you add will wait for you here. Start with our latest arrivals."
          action={
            <>
              <Link to="/shop" className={buttonVariants({ size: 'lg' })}>Continue shopping</Link>
              <Link to="/wishlist" className={buttonVariants({ size: 'lg', variant: 'outline' })}>View wishlist</Link>
            </>
          }
        />
      </div>
    )
  }

  return (
    <div className="container-v pb-8 pt-8 lg:pt-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
      <h1 className="mt-6 text-5xl">Your bag <span className="text-2xl text-stone">({pluralize(totals.itemCount, 'item')})</span></h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_26rem] xl:gap-20">
        <section aria-label="Items in your bag">
          <div className="mb-2 border-y border-line py-4">
            <FreeShippingProgress remaining={totals.freeShippingRemaining} />
          </div>
          <ul className="divide-y divide-line border-b border-line">
            {lines.map((line) => (
              <CartLineItem key={line.id} line={line} layout="page" />
            ))}
          </ul>
          <Link to="/shop" className="mt-6 inline-flex min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px]">
            Continue shopping
          </Link>
        </section>

        <aside aria-label="Order summary" className="h-fit bg-white p-6 lg:sticky lg:top-24 lg:p-8">
          <h2 className="font-display text-3xl">Summary</h2>
          <div className="mt-6">
            <PromoForm />
          </div>
          <div className="mt-8">
            <OrderTotals totals={totals} />
          </div>
          <Link to="/checkout" className={buttonVariants({ size: 'lg', block: true }) + ' mt-8'}>Proceed to checkout</Link>
          <p className="mt-4 text-center text-[0.75rem] text-stone">Demo checkout: no real payment is taken.</p>
        </aside>
      </div>
    </div>
  )
}
