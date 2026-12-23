import { Link } from 'react-router'
import { cn } from '@/shared/lib/cn'

export function Logo({ className, onDark }: { className?: string; onDark?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Veloura, home"
      className={cn('font-display text-[1.65rem] font-medium uppercase leading-none tracking-[0.34em] md:text-[1.85rem]', onDark ? 'text-paper' : 'text-ink', className)}
    >
      Veloura
    </Link>
  )
}
