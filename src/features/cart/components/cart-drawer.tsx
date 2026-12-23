import { ShoppingBag } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { buttonVariants } from '@/shared/ui/button-variants'
import { Dialog, DrawerContent } from '@/shared/ui/dialog'
import { EmptyState } from '@/shared/ui/empty-state'
import { formatPrice } from '@/shared/lib/format'
import { useCartTotals } from '../hooks'
import { useCartStore } from '../store'
import { CartLineItem } from './cart-line-item'
import { FreeShippingProgress } from './free-shipping-progress'

export function CartDrawer() {
  const open = useCartStore((state) => state.drawerOpen)
  const close = useCartStore((state) => state.closeDrawer)
  const lines = useCartStore((state) => state.lines)
  const totals = useCartTotals()
  const location = useLocation()

  useEffect(() => {
    close()
  }, [location.pathname, close])

  return (
    <Dialog open={open} onOpenChange={(value) => (value ? undefined : close())}>
      <DrawerContent
        title={`Your bag${totals.itemCount ? ` (${totals.itemCount})` : ''}`}
        footer={
          lines.length > 0 ? (
            <div>
              <div className="mb-4 flex justify-between text-[1.0625rem] font-medium">
                <span>Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              <p className="mb-4 text-[0.75rem] text-stone">Shipping and promo codes are applied in your bag and at checkout.</p>
              <div className="grid gap-3">
                <Link to="/checkout" className={buttonVariants({ block: true, size: 'lg' })}>Checkout</Link>
                <Link to="/cart" className={buttonVariants({ variant: 'outline', block: true })}>View bag</Link>
              </div>
            </div>
          ) : undefined
        }
      >
        {lines.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="size-10" strokeWidth={1.1} aria-hidden />}
            title="Your bag is empty"
            description="Add a piece you love and it will wait for you here."
            action={<Link to="/shop" onClick={close} className={buttonVariants({})}>Continue shopping</Link>}
            className="my-auto"
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="shrink-0 border-b border-line px-6 py-4">
              <FreeShippingProgress remaining={totals.freeShippingRemaining} />
            </div>
            <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto px-6" aria-label="Items in your bag">
              {lines.map((line) => (
                <CartLineItem key={line.id} line={line} />
              ))}
            </ul>
          </div>
        )}
      </DrawerContent>
    </Dialog>
  )
}
