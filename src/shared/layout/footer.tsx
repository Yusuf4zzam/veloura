import { SlidersHorizontal } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Link } from 'react-router'
import { CATEGORY_META } from '@/features/catalog/taxonomy'
import { CATEGORY_SLUGS } from '@/features/catalog/types'
import { Dialog, DialogTrigger } from '@/shared/ui/dialog'
import { Logo } from './logo'

// Demo tools are opened on request, so the modal and the select, switch and confirmation it needs load on first use.
const DemoTools = lazy(() => import('@/features/demo/demo-tools').then((module) => ({ default: module.DemoTools })))

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'New arrivals', to: '/shop?collection=new-arrivals' },
      { label: 'Best sellers', to: '/shop?collection=best-sellers' },
      { label: 'Seasonal edit', to: '/shop?collection=sale' },
      ...CATEGORY_SLUGS.slice(0, 3).map((slug) => ({ label: CATEGORY_META[slug].name, to: `/shop?category=${slug}` })),
    ],
  },
  {
    title: 'Customer care',
    links: [
      { label: 'Shipping & returns', to: '/pages/shipping-returns' },
      { label: 'Size guide', to: '/pages/size-guide' },
      { label: 'Care guide', to: '/pages/care-guide' },
      { label: 'Contact us', to: '/pages/contact' },
      { label: 'Order history', to: '/account/orders' },
    ],
  },
  {
    title: 'Veloura',
    links: [
      { label: 'Our story', to: '/pages/about' },
      { label: 'Privacy', to: '/pages/privacy' },
      { label: 'Terms', to: '/pages/terms' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-paper" data-on-dark>
      <div className="container-v py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo onDark />
            <p className="mt-6 max-w-xs text-[0.875rem] leading-relaxed text-sand">
              Considered fashion, made to last. Designed in small runs with natural fibres and honest craft.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="eyebrow !text-stone-soft">{column.title}</h2>
                <ul className="mt-5 space-y-1">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to} className="flex min-h-9 items-center text-[0.875rem] text-paper/90 transition-colors motion-fast hover:text-white">
                        <span className="link-underline">{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-paper/15 pt-8 text-[0.75rem] text-sand sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Veloura. A portfolio demo storefront: no real products are sold and no payments are processed.
          </p>
          <Dialog>
            <DialogTrigger asChild>
              <button type="button" className="inline-flex min-h-11 items-center gap-2 uppercase tracking-[0.14em] hover:text-white">
                <SlidersHorizontal className="size-3.5" aria-hidden /> Demo tools
              </button>
            </DialogTrigger>
            <Suspense fallback={null}>
              <DemoTools />
            </Suspense>
          </Dialog>
        </div>
      </div>
    </footer>
  )
}
