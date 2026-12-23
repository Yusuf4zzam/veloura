import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

const badgeVariants = cva('inline-flex items-center px-2.5 py-1 text-[0.625rem] font-medium uppercase tracking-[0.16em] leading-none', {
  variants: {
    tone: {
      neutral: 'bg-paper text-ink',
      dark: 'bg-ink text-paper',
      sale: 'bg-brick text-white',
      muted: 'bg-sand-soft text-ink-soft',
      outline: 'border border-line text-stone',
    },
  },
  defaultVariants: { tone: 'neutral' },
})

interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />
}
