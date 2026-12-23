import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useLayoutEffect, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { rememberOpener, restoreOpener } from '@/shared/lib/focus-return'
import { Dialog, DialogCloseButton, DialogOverlay, DialogPortal } from './dialog'

/**
 * A sheet is a dialog anchored to a screen edge: same Radix state, focus trap and Escape handling.
 * Sheets are opened from shared state rather than a Radix trigger, so the element that had focus when the sheet
 * opened is remembered here (a layout effect runs before Radix moves focus inside) and refocused on close.
 */
export function Sheet({ open, ...props }: ComponentProps<typeof Dialog>) {
  useLayoutEffect(() => {
    if (open) rememberOpener()
  }, [open])
  return <Dialog open={open} {...props} />
}

type Side = 'right' | 'left' | 'bottom'

interface SheetContentProps extends Omit<ComponentProps<typeof DialogPrimitive.Content>, 'title'> {
  title: ReactNode
  side?: Side
  /** Visually hide the title but keep it for screen readers. */
  hideTitle?: boolean
  widthClass?: string
  footer?: ReactNode
}

const sideClasses: Record<Side, string> = {
  right: 'v-sheet-right inset-y-0 right-0 h-dvh',
  left: 'v-sheet-left inset-y-0 left-0 h-dvh',
  bottom: 'v-sheet-bottom inset-x-0 bottom-0 max-h-[92dvh]',
}

/** Cart, mobile menu and mobile filters. */
export function SheetContent({ title, side = 'right', hideTitle, widthClass = 'w-[min(100vw,26rem)]', footer, className, children, ...props }: SheetContentProps) {
  const horizontal = side === 'left' || side === 'right'
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="sheet-content"
        aria-describedby={undefined}
        onCloseAutoFocus={restoreOpener}
        className={cn('fixed z-50 flex flex-col bg-paper shadow-2xl', sideClasses[side], horizontal && widthClass, className)}
        {...props}
      >
        <header className={cn('flex shrink-0 items-center justify-between border-b border-line pl-6 pr-3', hideTitle ? 'sr-only' : 'h-[4.5rem]')}>
          <DialogPrimitive.Title className="font-display text-2xl">{title}</DialogPrimitive.Title>
        </header>
        {hideTitle ? null : <DialogCloseButton className="right-3 top-[0.8125rem]" />}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {footer ? <footer className="shrink-0 border-t border-line bg-white px-6 py-5">{footer}</footer> : null}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}
