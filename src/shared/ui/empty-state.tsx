import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface StateProps {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
  /** Use 1 when the state is the whole page's content, so the page keeps a level-one heading. */
  headingLevel?: 1 | 2
}

export function EmptyState({ icon, title, description, action, className, headingLevel = 2 }: StateProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <div className={cn('mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center', className)}>
      {icon ? <div className="mb-6 text-stone-soft">{icon}</div> : null}
      <Heading className="font-display text-3xl">{title}</Heading>
      {description ? <p className="mt-3 text-stone">{description}</p> : null}
      {action ? <div className="mt-8 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  )
}
