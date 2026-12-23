import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { restoreOpener } from '@/shared/lib/focus-return'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

function Overlay({ className }: { className?: string }) {
  return <DialogPrimitive.Overlay className={cn('v-overlay fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px]', className)} />
}

function CloseButton({ className }: { className?: string }) {
  return (
    <DialogPrimitive.Close
      aria-label="Close"
      className={cn('absolute right-3 top-3 flex size-11 items-center justify-center text-ink transition-colors hover:bg-sand-soft', className)}
    >
      <X className="size-5" strokeWidth={1.5} aria-hidden />
    </DialogPrimitive.Close>
  )
}

interface ModalProps extends Omit<ComponentProps<typeof DialogPrimitive.Content>, 'title'> {
  title: ReactNode
  description?: ReactNode
  size?: 'md' | 'lg'
}

/** Centered modal dialog. Radix handles focus trapping, Escape, and focus restoration. */
export function ModalContent({ title, description, size = 'md', className, children, ...props }: ModalProps) {
  return (
    <DialogPrimitive.Portal>
      <Overlay />
      <DialogPrimitive.Content
        {...(description ? {} : { 'aria-describedby': undefined })}
        className={cn(
          'v-modal fixed left-1/2 top-1/2 z-50 flex max-h-[min(90dvh,820px)] w-[calc(100vw-2rem)] flex-col bg-white shadow-2xl',
          size === 'md' ? 'max-w-lg' : 'max-w-2xl',
          className,
        )}
        {...props}
      >
        <header className="shrink-0 border-b border-line px-6 py-5 pr-16">
          <DialogPrimitive.Title className="font-display text-2xl">{title}</DialogPrimitive.Title>
          {description ? <DialogPrimitive.Description className="mt-1 text-[0.8125rem] text-stone">{description}</DialogPrimitive.Description> : null}
        </header>
        <div className="overflow-y-auto px-6 py-6">{children}</div>
        <CloseButton className="top-3.5" />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

type Side = 'right' | 'left' | 'bottom' | 'top'

interface DrawerProps extends Omit<ComponentProps<typeof DialogPrimitive.Content>, 'title'> {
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
  bottom: 'v-sheet-bottom inset-x-0 bottom-0 max-h-[92dvh] rounded-t-none',
  top: 'v-sheet-top inset-x-0 top-0',
}

/** Edge-anchored panel (cart, mobile menu, filters, search). Same Radix semantics as the modal. */
export function DrawerContent({ title, side = 'right', hideTitle, widthClass = 'w-[min(100vw,26rem)]', footer, className, children, ...props }: DrawerProps) {
  const horizontal = side === 'left' || side === 'right'
  return (
    <DialogPrimitive.Portal>
      <Overlay />
      <DialogPrimitive.Content
        aria-describedby={undefined}
        onCloseAutoFocus={restoreOpener}
        className={cn('fixed z-50 flex flex-col bg-paper shadow-2xl', sideClasses[side], horizontal && widthClass, className)}
        {...props}
      >
        <header className={cn('flex shrink-0 items-center justify-between border-b border-line pl-6 pr-3', hideTitle ? 'sr-only' : 'h-[4.5rem]')}>
          <DialogPrimitive.Title className="font-display text-2xl">{title}</DialogPrimitive.Title>
        </header>
        {hideTitle ? null : <CloseButton className="right-3 top-[0.8125rem]" />}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {footer ? <footer className="shrink-0 border-t border-line bg-white px-6 py-5">{footer}</footer> : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export { CloseButton as DialogCloseButton }
