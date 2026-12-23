import { Star } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

interface RatingProps {
  value: number
  count?: number
  className?: string
  size?: 'sm' | 'md'
}

export function Rating({ value, count, className, size = 'sm' }: RatingProps) {
  const dimension = size === 'sm' ? 'size-3.5' : 'size-4'
  return (
    <div className={cn('flex items-center gap-2 text-[0.8125rem] text-stone', className)}>
      <span className="flex gap-0.5" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        {Array.from({ length: 5 }, (_, i) => {
          const fill = Math.max(0, Math.min(1, value - i))
          return (
            <span key={i} className={cn('relative inline-block', dimension)} aria-hidden>
              <Star className={cn('absolute inset-0', dimension, 'text-sand')} strokeWidth={1.5} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={cn(dimension, 'fill-ink text-ink')} strokeWidth={1.5} />
              </span>
            </span>
          )
        })}
      </span>
      {count !== undefined ? <span>({count})</span> : null}
    </div>
  )
}
