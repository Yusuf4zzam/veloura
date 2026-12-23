import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'
import { controlBase } from './control-styles'

export function Input({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return <input type={type} data-slot="input" className={cn(controlBase, className)} {...props} />
}
