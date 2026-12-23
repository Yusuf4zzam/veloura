import { RotateCcw, Scissors, Truck } from 'lucide-react'
import { Link } from 'react-router'
import { ProductRail } from '@/features/catalog/components/product-rail'
import { buildQuery } from '@/features/catalog/domain'
import { useProducts } from '@/features/catalog/queries'
import { useSeo } from '@/shared/hooks/use-seo'
import { cn } from '@/shared/lib/cn'
import { buttonVariants } from '@/shared/ui/button-variants'
import { ProductImage } from '@/shared/ui/product-image'
import { NewsletterForm } from './newsletter-form'

const NEW_ARRIVALS = buildQuery({ collection: 'new-arrivals', sort: 'newest', pageSize: 8 })
const BEST_SELLERS = buildQuery({ collection: 'best-sellers', sort: 'best-selling', pageSize: 4 })

const COLLECTIONS = [
  { title: 'Knit Season', caption: 'Merino, mohair and lambswool', to: '/shop?category=knitwear', imageKey: 'collection-knitwear', alt: 'Close detail of a chunky brown knit cardigan held in both hands', className: 'lg:col-span-5 lg:row-span-2' },
  { title: 'The Coat Edit', caption: 'Trenches and overcoats', to: '/shop?category=outerwear', imageKey: 'collection-outerwear', alt: 'Woman in a camel wool coat standing in front of a stone arch', className: 'lg:col-span-4' },
  { title: 'Resort Dressing', caption: 'Linen, chiffon and cotton', to: '/shop?category=dresses', imageKey: 'collection-dresses', alt: 'Woman in a lavender striped maxi dress and straw hat at sunset', className: 'lg:col-span-3' },
  { title: 'Everyday Tailoring', caption: 'Shirts and fine-knit basics', to: '/shop?category=tops', imageKey: 'collection-tailoring', alt: 'Woman in a white blazer and white skirt crossing a city street', className: 'lg:col-span-7' },
] as const

const PROMISES = [
  { icon: Truck, title: 'Complimentary shipping', text: 'On every order over $200.' },
  { icon: RotateCcw, title: 'Thirty-day returns', text: 'Free and simple, no questions asked.' },
  { icon: Scissors, title: 'Made to be repaired', text: 'Resoleable boots and a free mending service.' },
]

export function HomePage() {
  useSeo({ canonicalPath: '/' })
  const newArrivals = useProducts(NEW_ARRIVALS)
  const bestSellers = useProducts(BEST_SELLERS)

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="hero-heading" className="relative border-b border-line">
        <div className="grid lg:min-h-[calc(100dvh-7.25rem)] lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center px-5 py-14 md:px-8 lg:order-1 lg:px-12 xl:pl-[max(3rem,calc((100vw-1440px)/2+3rem))] xl:pr-20">
            <p className="eyebrow animate-fade-up">The Winter Edit · 2026</p>
            <h1 id="hero-heading" className="mt-6 animate-fade-up text-[3.25rem] leading-[1.02] [animation-delay:80ms] md:text-7xl xl:text-[5.5rem]">
              Considered pieces,<br />
              <em className="font-normal italic">made to be lived in.</em>
            </h1>
            <p className="mt-7 max-w-md animate-fade-up text-[1.0625rem] text-ink-soft [animation-delay:160ms]">
              Tailored outerwear, fine knitwear and leather accessories in natural fibres, designed in small runs to be worn for years, not seasons.
            </p>
            <div className="mt-10 flex animate-fade-up flex-wrap gap-3 [animation-delay:240ms]">
              <Link to="/shop?collection=new-arrivals" className={buttonVariants({ size: 'lg' })}>Shop new arrivals</Link>
              <Link to="/shop?category=outerwear" className={buttonVariants({ size: 'lg', variant: 'outline' })}>The coat edit</Link>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <ProductImage
              kind="editorial"
              imageKey="hero"
              alt="Woman in a long taupe trench coat, her hair blown by the wind, walking through the city in profile"
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority
              className="!aspect-[4/5] max-h-[80dvh] w-full md:max-h-[62dvh] lg:!aspect-auto lg:h-full lg:max-h-none"
            />
          </div>
        </div>
      </section>

      {/* Promises */}
      <section aria-label="Our promises" className="border-b border-line">
        <ul className="container-v grid gap-6 py-8 sm:grid-cols-3">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <Icon className="mt-0.5 size-5 shrink-0" strokeWidth={1.3} aria-hidden />
              <div>
                <p className="text-[0.8125rem] font-medium uppercase tracking-[0.12em]">{title}</p>
                <p className="mt-0.5 text-[0.875rem] text-stone">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ProductRail
        id="new-arrivals"
        eyebrow="Just in"
        title="New arrivals"
        products={newArrivals.data?.items}
        isPending={newArrivals.isPending}
        isError={newArrivals.isError}
        error={newArrivals.error}
        onRetry={() => void newArrivals.refetch()}
        skeletonCount={8}
        action={{ label: 'View all new arrivals', to: '/shop?collection=new-arrivals' }}
      />

      {/* Featured collections */}
      <section aria-labelledby="collections-heading" className="container-v py-14 lg:py-20">
        <div className="mb-10">
          <p className="eyebrow mb-3">Curated for the season</p>
          <h2 id="collections-heading" className="text-4xl lg:text-5xl">Featured collections</h2>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {COLLECTIONS.map((collection, index) => (
            <li key={collection.title} className={collection.className}>
              <Link to={collection.to} className="group relative block h-full overflow-hidden">
                <ProductImage
                  kind="editorial"
                  imageKey={collection.imageKey}
                  alt={collection.alt}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className={index === 0 ? 'lg:!aspect-auto lg:h-full lg:min-h-[44rem]' : 'lg:!aspect-[16/10]'}
                  imgClassName="transition-transform duration-[1200ms] ease-[var(--ease-luxe)] group-hover:scale-[1.04]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/30 to-transparent p-6 pt-20 text-paper" data-on-dark>
                  <h3 className="text-3xl">{collection.title}</h3>
                  <p className="mt-1 flex items-center justify-between text-[0.8125rem] text-sand">
                    {collection.caption}
                    <span className="link-underline text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-paper">Shop</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <ProductRail
        id="best-sellers"
        eyebrow="Loved by our customers"
        title="Best sellers"
        products={bestSellers.data?.items}
        isPending={bestSellers.isPending}
        isError={bestSellers.isError}
        error={bestSellers.error}
        onRetry={() => void bestSellers.refetch()}
        action={{ label: 'View all best sellers', to: '/shop?collection=best-sellers' }}
      />

      {/* Editorial campaign */}
      <section aria-labelledby="campaign-heading" className="my-14 bg-ink text-paper lg:my-20" data-on-dark>
        <div className="grid lg:grid-cols-2">
          <ProductImage
            kind="editorial"
            imageKey="campaign"
            alt="Portrait of a woman with short blonde hair in a black belted coat, looking up and away against a warm neutral wall"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="!aspect-[4/5] w-full lg:!aspect-auto lg:h-full lg:min-h-[44rem]"
          />
          <div className="flex flex-col justify-center px-5 py-16 md:px-12 lg:px-20">
            <p className="eyebrow !text-stone-soft">Campaign · Winter 2026</p>
            <h2 id="campaign-heading" className="mt-6 text-5xl leading-[1.05] lg:text-6xl">
              Quiet <em className="font-normal italic">confidence</em>, cut in black.
            </h2>
            <p className="mt-6 max-w-md text-[1.0625rem] text-sand">
              Our winter campaign was shot over two days in a disused studio, with one rule: nothing that shouts. Soft structure, deep tones and fabrics that move.
            </p>
            <div className="mt-10">
              <Link to="/shop?collection=featured" className={buttonVariants({ variant: 'light', size: 'lg' })}>Explore the edit</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand story */}
      <section aria-labelledby="story-heading" className="container-v py-14 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <ProductImage
              kind="editorial"
              imageKey="story"
              alt="Three friends lying close together on neutral linen, looking into the camera, wearing soft cream knits"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="eyebrow">Our story</p>
            <h2 id="story-heading" className="mt-4 text-4xl leading-[1.1] lg:text-6xl">Fewer, better things.</h2>
            <div className="mt-8 max-w-xl space-y-5 text-[1.0625rem] text-ink-soft">
              <p>Veloura began with a simple frustration: a wardrobe full of clothes and nothing worth wearing. We design a small number of pieces each season, in natural fibres, with the proportions we kept looking for.</p>
              <p>Every garment is made in family-run workshops in Portugal and Italy, where we know the people who cut and stitch it. We would rather you owned one coat for ten years than five for one winter.</p>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-8">
              {[
                ['92%', 'natural fibres'],
                ['6', 'workshops we visit each year'],
                ['10 yrs', 'average life we design for'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dd className="font-display text-4xl">{value}</dd>
                  <dt className="mt-1 text-[0.8125rem] text-stone">{label}</dt>
                </div>
              ))}
            </dl>
            <Link to="/pages/about" className={cn(buttonVariants({ variant: 'link', size: 'sm' }), 'mt-10 px-0')}>Read our story</Link>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      {/* The footer carries a top margin for ordinary pages; here the band runs straight into it. */}
      <section aria-labelledby="newsletter-heading" className="-mb-24 bg-sand-soft">
        <div className="container-v grid gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="eyebrow">Stay close</p>
            <h2 id="newsletter-heading" className="mt-4 text-4xl lg:text-5xl">Join the Veloura list</h2>
            <p className="mt-4 max-w-md text-ink-soft">New arrivals, studio notes and early access to each season’s edit. Subscribe and receive 10% off your first order.</p>
          </div>
          <div className="lg:pt-6">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  )
}
