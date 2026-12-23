import { Link } from 'react-router'
import { useSeo } from '@/shared/hooks/use-seo'
import { buttonVariants } from '@/shared/ui/button-variants'
import { EmptyState } from '@/shared/ui/empty-state'

export function NotFoundPage() {
  useSeo({ title: 'Page not found', noindex: true })
  return (
    <div className="container-v py-24">
      <EmptyState
          headingLevel={1}
        title="We couldn’t find that page"
        description="The page may have moved, or the link may be incorrect."
        action={
          <>
            <Link to="/" className={buttonVariants({})}>Back to home</Link>
            <Link to="/shop" className={buttonVariants({ variant: 'outline' })}>Shop all</Link>
          </>
        }
      />
    </div>
  )
}
