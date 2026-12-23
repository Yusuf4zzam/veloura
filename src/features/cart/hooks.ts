import { useMemo } from 'react'
import { computeTotals, validatePromo, subtotalOf } from './domain'
import { useCartStore } from './store'
import type { CartTotals, DeliveryMethodId } from './types'

export function useCartTotals(deliveryMethod: DeliveryMethodId = 'standard'): CartTotals {
  const lines = useCartStore((state) => state.lines)
  const promoCode = useCartStore((state) => state.promoCode)
  return useMemo(() => computeTotals(lines, { deliveryMethod, promoCode: promoCode ?? undefined }), [lines, promoCode, deliveryMethod])
}

export function useCartCount(): number {
  return useCartStore((state) => state.lines.reduce((sum, line) => sum + line.quantity, 0))
}

/** Explains why an applied promo is not currently discounting the bag (e.g. subtotal fell below its minimum). */
export function usePromoWarning(): string | null {
  const lines = useCartStore((state) => state.lines)
  const promoCode = useCartStore((state) => state.promoCode)
  return useMemo(() => {
    if (!promoCode) return null
    const result = validatePromo(promoCode, subtotalOf(lines))
    return result.ok ? null : result.reason
  }, [lines, promoCode])
}
