import { formatPrice } from '@/shared/lib/format'
import { FREE_SHIPPING_THRESHOLD } from '../domain'

export function FreeShippingProgress({ remaining }: { remaining: number }) {
  const progress = Math.min(100, Math.round(((FREE_SHIPPING_THRESHOLD - remaining) / FREE_SHIPPING_THRESHOLD) * 100))
  return (
    <div>
      <p className="text-[0.8125rem]">
        {remaining === 0 ? (
          <>You’ve unlocked <strong className="font-medium">complimentary standard shipping</strong>.</>
        ) : (
          <>You’re <strong className="font-medium">{formatPrice(remaining, { whole: true })}</strong> away from complimentary shipping.</>
        )}
      </p>
      <div aria-hidden className="mt-2.5 h-[3px] w-full bg-sand-soft">
        <div className="h-full bg-ink transition-[width] duration-700 ease-[var(--ease-luxe)]" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
