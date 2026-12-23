import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/shared/lib/cn'
import { pageWindow } from './pagination-utils'

interface PaginationProps {
  page: number
  pageCount: number
  /** Builds the URL for a page so every page is a real, shareable link. */
  hrefFor: (page: number) => string
}

export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) return null
  const item = 'flex size-11 items-center justify-center text-[0.8125rem] transition-colors motion-fast'
  return (
    <nav aria-label="Pagination" className="mt-16 flex justify-center">
      <ul className="flex items-center gap-1">
        <li>
          {page > 1 ? (
            <Link to={hrefFor(page - 1)} aria-label="Previous page" className={cn(item, 'hover:bg-sand-soft')}>
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          ) : (
            <span aria-hidden className={cn(item, 'text-sand')}><ChevronLeft className="size-4" /></span>
          )}
        </li>
        {pageWindow(page, pageCount).map((p, i) =>
          p === null ? (
            <li key={`gap-${i}`} aria-hidden className={cn(item, 'text-stone')}>…</li>
          ) : (
            <li key={p}>
              <Link
                to={hrefFor(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                className={cn(item, p === page ? 'bg-ink text-paper' : 'hover:bg-sand-soft')}
              >
                {p}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < pageCount ? (
            <Link to={hrefFor(page + 1)} aria-label="Next page" className={cn(item, 'hover:bg-sand-soft')}>
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span aria-hidden className={cn(item, 'text-sand')}><ChevronRight className="size-4" /></span>
          )}
        </li>
      </ul>
    </nav>
  )
}
