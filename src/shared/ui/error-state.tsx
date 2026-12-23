import { TriangleAlert } from 'lucide-react'
import { Button } from './button'
import { EmptyState } from './empty-state'
import { ApiError } from '@/shared/lib/api'

interface ErrorStateProps {
  error?: unknown
  title?: string
  onRetry?: () => void
}

export function ErrorState({ error, title = 'Something went wrong', onRetry }: ErrorStateProps) {
  const message = error instanceof ApiError ? error.message : 'We couldn’t load this right now. Please try again.'
  return (
    <div role="alert">
      <EmptyState
        icon={<TriangleAlert className="size-9" strokeWidth={1.25} aria-hidden />}
        title={title}
        description={message}
        action={onRetry ? <Button onClick={onRetry} variant="outline">Try again</Button> : undefined}
      />
    </div>
  )
}
