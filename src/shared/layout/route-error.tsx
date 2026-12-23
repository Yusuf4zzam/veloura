import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { buttonVariants } from '@/shared/ui/button-variants'
import { EmptyState } from '@/shared/ui/empty-state'
import { useSeo } from '@/shared/hooks/use-seo'

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  useSeo({ title: notFound ? 'Page not found' : 'Something went wrong', noindex: true })
  return (
    <div className="container-v py-24">
      <EmptyState
        title={notFound ? 'We couldn’t find that page' : 'Something went wrong'}
        description={notFound ? 'The page may have moved, or the link may be incorrect.' : 'An unexpected error occurred. Try reloading the page.'}
        action={<Link to="/" className={buttonVariants({})}>Back to home</Link>}
      />
    </div>
  )
}
