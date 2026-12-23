import { Minus, Plus } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  label: string
  compact?: boolean
}

export function QuantityStepper({ value, min = 1, max, onChange, label, compact }: QuantityStepperProps) {
  const size = compact ? 'size-9' : 'size-11'
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-line bg-white">
      <button
        type="button"
        aria-label={`Decrease quantity of ${label}`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className={cn(size, 'flex items-center justify-center transition-colors motion-fast hover:bg-sand-soft disabled:text-sand disabled:hover:bg-transparent')}
      >
        <Minus className="size-3.5" aria-hidden />
      </button>
      <output aria-live="polite" aria-label={`Quantity of ${label}`} className={cn('flex min-w-9 items-center justify-center text-[0.9375rem] tabular-nums', compact && 'text-[0.875rem]')}>
        {value}
      </output>
      <button
        type="button"
        aria-label={`Increase quantity of ${label}`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className={cn(size, 'flex items-center justify-center transition-colors motion-fast hover:bg-sand-soft disabled:text-sand disabled:hover:bg-transparent')}
      >
        <Plus className="size-3.5" aria-hidden />
      </button>
    </div>
  )
}
