import { Heart, Menu, Search, ShoppingBag, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { useAuthStore } from '@/features/account/store'
import { useSignOut } from '@/features/account/use-sign-out'
import { useCartCount } from '@/features/cart/hooks'
import { useCartStore } from '@/features/cart/store'
import { useWishlistStore } from '@/features/wishlist/store'
import { cn } from '@/shared/lib/cn'
import { useUiStore } from '@/shared/lib/ui-store'
import { rememberOpener } from '@/shared/lib/focus-return'
import { pluralize } from '@/shared/lib/format'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/shared/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { Logo } from './logo'
import { NAV_GROUPS, NAV_LINKS } from './nav-data'
import { NavDropdown } from './nav-dropdown'

const iconButton =
  'relative flex size-11 items-center justify-center transition-[background-color,scale] motion-fast hover:bg-sand-soft active:scale-95 active:bg-sand'

/** Desktop hover/focus label for an icon-only control. The control keeps its own aria-label. */
function IconTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/** Signed-in users get a quick menu; signed-out users go straight to the sign-in page. */
function AccountControl() {
  const user = useAuthStore((state) => state.session?.user)
  const signOut = useSignOut()
  if (!user) {
    return (
      <IconTip label="Sign in">
        <Link to="/sign-in" aria-label="Sign in" className={cn(iconButton, 'hidden sm:flex')}>
          <User className="size-[1.25rem]" strokeWidth={1.4} aria-hidden />
        </Link>
      </IconTip>
    )
  }
  return (
    <DropdownMenu>
      <IconTip label="Account">
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="Your account" className={cn(iconButton, 'hidden sm:flex')}>
            <User className="size-[1.25rem]" strokeWidth={1.4} aria-hidden />
          </button>
        </DropdownMenuTrigger>
      </IconTip>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link to="/account">Overview</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/account/orders">Orders</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/account/profile">Profile</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Badge({ count, bump }: { count: number; bump?: boolean }) {
  if (count === 0) return null
  return (
    <span
      aria-hidden
      key={count}
      className={cn(
        'absolute right-0.5 top-0.5 flex min-w-[1.0625rem] items-center justify-center rounded-full bg-ink px-1 text-[0.625rem] font-medium leading-[1.0625rem] text-paper',
        bump && 'animate-bump',
      )}
    >
      {count}
    </span>
  )
}

export function Header() {
  const cartCount = useCartCount()
  const wishlistCount = useWishlistStore((state) => state.items.length)
  const openCart = useCartStore((state) => state.openDrawer)
  const setSearchOpen = useUiStore((state) => state.setSearchOpen)
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen)
  const topLink = ({ isActive }: { isActive: boolean }) =>
    cn('flex h-[4.5rem] items-center whitespace-nowrap text-[0.75rem] font-medium uppercase tracking-[0.14em]', isActive ? 'text-ink' : 'text-ink-soft')

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      {/* Below xl: menu button | logo | icons. From xl: logo | navigation | icons. */}
      <div className="container-v relative grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center xl:grid-cols-[auto_1fr_auto] xl:gap-10">
        <div className="flex items-center xl:hidden">
          <button type="button" onClick={(event) => { rememberOpener(event.currentTarget); setMobileNavOpen(true) }} aria-label="Open menu" className={cn(iconButton, '-ml-3')}>
            <Menu className="size-[1.375rem]" strokeWidth={1.4} aria-hidden />
          </button>
        </div>

        <Logo />

        <nav aria-label="Primary" className="hidden xl:block">
          <ul className="flex items-center justify-center gap-8">
            <li>
              <NavLink to={NAV_LINKS.newIn.to} className={topLink} end>
                <span className="link-underline">{NAV_LINKS.newIn.label}</span>
              </NavLink>
            </li>
            {NAV_GROUPS.map((group) => (
              <NavDropdown key={group.label} group={group} />
            ))}
            <li>
              <NavLink to={NAV_LINKS.bestSellers.to} className={topLink}>
                <span className="link-underline">{NAV_LINKS.bestSellers.label}</span>
              </NavLink>
            </li>
            <li>
              <NavLink to={NAV_LINKS.sale.to} className={topLink}>
                <span className="link-underline">{NAV_LINKS.sale.label}</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Right: utility icons */}
        <div className="flex items-center justify-end">
          <IconTip label="Search">
            <button type="button" onClick={(event) => { rememberOpener(event.currentTarget); setSearchOpen(true) }} aria-label="Search" className={iconButton}>
              <Search className="size-[1.25rem]" strokeWidth={1.4} aria-hidden />
            </button>
          </IconTip>
          <AccountControl />
          <IconTip label="Wishlist">
            <Link to="/wishlist" aria-label={wishlistCount > 0 ? `Wishlist, ${pluralize(wishlistCount, 'item')}` : 'Wishlist'} className={cn(iconButton, 'hidden sm:flex')}>
              <Heart className="size-[1.25rem]" strokeWidth={1.4} aria-hidden />
              <Badge count={wishlistCount} />
            </Link>
          </IconTip>
          <IconTip label="Bag">
            <button type="button" onClick={(event) => { rememberOpener(event.currentTarget); openCart() }} aria-label={cartCount > 0 ? `Open shopping bag, ${pluralize(cartCount, 'item')}` : 'Open shopping bag'} className={cn(iconButton, '-mr-3')}>
              <ShoppingBag className="size-[1.25rem]" strokeWidth={1.4} aria-hidden />
              <Badge count={cartCount} bump />
            </button>
          </IconTip>
        </div>
      </div>
    </header>
  )
}
