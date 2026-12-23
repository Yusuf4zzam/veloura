import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Heart, Search, User } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuthStore } from '@/features/account/store'
import { useUiStore } from '@/shared/lib/ui-store'
import { Dialog, DrawerContent } from '@/shared/ui/dialog'
import { NAV_GROUPS, NAV_LINKS } from './nav-data'

export function MobileNav() {
  const open = useUiStore((state) => state.mobileNavOpen)
  const setOpen = useUiStore((state) => state.setMobileNavOpen)
  const setSearchOpen = useUiStore((state) => state.setSearchOpen)
  const signedIn = useAuthStore((state) => state.session !== null)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.search, setOpen])

  const link = 'flex min-h-12 items-center font-display text-[1.75rem]'
  const small = 'flex min-h-11 items-center gap-3 text-[0.8125rem] uppercase tracking-[0.14em]'

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DrawerContent title="Menu" side="left" widthClass="w-[min(100vw,22rem)]">
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-6">
          <ul>
            <li><Link to={NAV_LINKS.newIn.to} className={link}>{NAV_LINKS.newIn.label}</Link></li>
            <li><Link to={NAV_LINKS.bestSellers.to} className={link}>{NAV_LINKS.bestSellers.label}</Link></li>
          </ul>
          {NAV_GROUPS.map((group) => (
            <section key={group.label} aria-label={group.label} className="mt-6 border-t border-line pt-5">
              <h3 className="eyebrow mb-2">{group.label}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="flex min-h-11 items-center text-[1.0625rem]">{item.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <ul className="mt-6 border-t border-line pt-4">
            <li><Link to={NAV_LINKS.sale.to} className={small}>{NAV_LINKS.sale.label}</Link></li>
          </ul>
        </nav>
        <div className="shrink-0 border-t border-line px-6 py-4">
          <DialogPrimitive.Close asChild>
            <button type="button" onClick={() => setSearchOpen(true)} className={small}>
              <Search className="size-4" aria-hidden /> Search
            </button>
          </DialogPrimitive.Close>
          <Link to={signedIn ? '/account' : '/sign-in'} className={small}>
            <User className="size-4" aria-hidden /> {signedIn ? 'My account' : 'Sign in'}
          </Link>
          <Link to="/wishlist" className={small}>
            <Heart className="size-4" aria-hidden /> Wishlist
          </Link>
        </div>
      </DrawerContent>
    </Dialog>
  )
}
