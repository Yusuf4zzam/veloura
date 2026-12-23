import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close
export const DialogPortal = DialogPrimitive.Portal

/** Dimmed, softly blurred backdrop shared by dialogs, sheets and the search overlay. */
export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return <DialogPrimitive.Overlay data-slot="dialog-overlay" className={cn('v-overlay fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px]', className)} {...props} />
}

export function DialogCloseButton({ className }: { className?: string }) {
  return (
    <DialogPrimitive.Close
      aria-label="Close"
      className={cn('absolute right-3 top-3 flex size-11 items-center justify-center text-ink transition-[background-color,scale] motion-fast hover:bg-sand-soft active:scale-95', className)}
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
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        {...(description ? {} : { 'aria-describedby': undefined })}
        className={cn(
          'v-modal fixed left-1/2 top-1/2 z-50 flex max-h-[min(90dvh,820px)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col bg-white shadow-2xl',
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
        <DialogCloseButton className="top-3.5" />
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}
