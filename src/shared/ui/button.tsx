import { Slot } from '@radix-ui/react-slot'
import { Loader2 } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'
import { buttonVariants, type ButtonVariantProps } from './button-variants'

interface ButtonProps extends ComponentProps<'button'>, ButtonVariantProps {
  /** Shows a spinner, disables the button and sets aria-busy. */
  loading?: boolean
  /** Render the styles on the child element instead (for example a router Link). */
  asChild?: boolean
}

export function Button({ className, variant, size, block, loading, asChild, disabled, children, type = 'button', ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, block }), className)
  if (asChild) return <Slot data-slot="button" className={classes} {...props}>{children}</Slot>
  return (
    <button
      data-slot="button"
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  )
}
