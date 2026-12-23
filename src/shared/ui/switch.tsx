import * as SwitchPrimitive from '@radix-ui/react-switch'
import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-ink/40 bg-white transition-[background-color,border-color] motion-base',
        'hover:border-ink data-[state=checked]:border-ink data-[state=checked]:bg-ink',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-45',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block size-4 translate-x-[3px] rounded-full bg-ink shadow-sm transition-[translate,background-color] motion-base',
          'data-[state=checked]:translate-x-[23px] data-[state=checked]:bg-paper',
        )}
      />
    </SwitchPrimitive.Root>
  )
}
