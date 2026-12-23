import { Outlet, ScrollRestoration } from 'react-router'
import { CartDrawer } from '@/features/cart/components/cart-drawer'
import { SearchOverlay } from '@/features/search/components/search-overlay'
import { Toaster } from '@/shared/ui/toaster'
import { AnnouncementBar } from './announcement-bar'
import { Footer } from './footer'
import { Header } from './header'
import { MobileNav } from './mobile-nav'

export function AppLayout() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] bg-ink px-5 py-3 text-paper focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
      <CartDrawer />
      <SearchOverlay />
      <Toaster />
      <ScrollRestoration />
    </>
  )
}
