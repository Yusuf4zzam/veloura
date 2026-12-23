import { Link, useParams } from 'react-router'
import { SizeGuideContent } from '@/features/catalog/components/size-guide'
import { useSeo } from '@/shared/hooks/use-seo'
import { Breadcrumbs } from '@/shared/ui/breadcrumbs'
import { buttonVariants } from '@/shared/ui/button-variants'
import { EmptyState } from '@/shared/ui/empty-state'
import { INFO_PAGES } from './pages-content'

export function InfoPage() {
  const { slug = '' } = useParams()
  const page = INFO_PAGES[slug]
  useSeo({
    title: page?.title ?? 'Page not found',
    ...(page ? { description: page.description, canonicalPath: `/pages/${slug}` } : { noindex: true }),
  })

  if (!page) {
    return (
      <div className="container-v py-24">
        <EmptyState title="We couldn’t find that page" action={<Link to="/" className={buttonVariants({})}>Back to home</Link>} />
      </div>
    )
  }

  return (
    <div className="container-v pb-8 pt-8 lg:pt-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: page.title }]} />
      <article className="mx-auto mt-10 max-w-3xl">
        <h1 className="text-5xl lg:text-6xl">{page.title}</h1>
        <p className="mt-6 text-[1.1875rem] text-ink-soft">{page.intro}</p>
        {page.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            {section.heading ? <h2 className="text-3xl">{section.heading}</h2> : null}
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-ink-soft">{paragraph}</p>
            ))}
          </section>
        ))}
        {page.extra === 'size-guide' ? (
          <div className="mt-10 space-y-14">
            <section><h2 className="mb-6 text-3xl">Clothing</h2><SizeGuideContent kind="clothing" /></section>
            <section><h2 className="mb-6 text-3xl">Footwear</h2><SizeGuideContent kind="footwear" /></section>
          </div>
        ) : null}
      </article>
    </div>
  )
}
