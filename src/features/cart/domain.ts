import type { CartLine, CartTotals, DeliveryMethod, DeliveryMethodId, PromoCode } from './types'

export const MAX_PER_LINE = 10
/** Standard shipping is free once the discounted subtotal reaches this value (cents). */
export const FREE_SHIPPING_THRESHOLD = 20_000

export const DELIVERY_METHODS: DeliveryMethod[] = [
  { id: 'standard', label: 'Standard delivery', eta: '3–5 working days', price: 900 },
  { id: 'express', label: 'Express delivery', eta: '1–2 working days', price: 1800 },
  { id: 'next-day', label: 'Next-day delivery', eta: 'Order before 2pm, delivered tomorrow', price: 2800 },
]

export const PROMO_CODES: PromoCode[] = [
  { code: 'WELCOME10', description: '10% off your first order', kind: 'percent', value: 10, minSubtotal: 0 },
  { code: 'VELOURA15', description: '15% off orders over $150', kind: 'percent', value: 15, minSubtotal: 15_000 },
  { code: 'LOYAL20', description: '$20 off orders over $100', kind: 'fixed', value: 2_000, minSubtotal: 10_000 },
  { code: 'FREESHIP', description: 'Free delivery on any order', kind: 'free-shipping', value: 0, minSubtotal: 0 },
  { code: 'SUMMER25', description: '25% off summer styles', kind: 'percent', value: 25, minSubtotal: 0, expiresAt: '2026-09-30T23:59:59Z' },
]

export function getDeliveryMethod(id: DeliveryMethodId): DeliveryMethod {
  const method = DELIVERY_METHODS.find((m) => m.id === id)
  if (!method) throw new Error(`Unknown delivery method "${id}"`)
  return method
}

export function makeLineId(productId: string, size: string, color: string): string {
  return `${productId}:${size}:${color}`
}

export function clampQuantity(quantity: number, maxQuantity: number): number {
  return Math.max(1, Math.min(Math.floor(quantity), MAX_PER_LINE, Math.max(1, maxQuantity)))
}

export type NewCartLine = Omit<CartLine, 'id' | 'quantity'>

/**
 * Adds a variant to the cart. The same product in a different size or colour becomes its own line;
 * the same variant merges into the existing line, capped by stock and the per-line limit.
 */
export function addToLines(lines: CartLine[], item: NewCartLine, quantity: number): CartLine[] {
  const id = makeLineId(item.productId, item.size, item.color)
  const existing = lines.find((line) => line.id === id)
  if (existing) {
    return lines.map((line) =>
      line.id === id ? { ...line, quantity: clampQuantity(line.quantity + quantity, line.maxQuantity) } : line,
    )
  }
  return [...lines, { ...item, id, quantity: clampQuantity(quantity, item.maxQuantity) }]
}

export function setLineQuantity(lines: CartLine[], id: string, quantity: number): CartLine[] {
  if (quantity <= 0) return removeLine(lines, id)
  return lines.map((line) => (line.id === id ? { ...line, quantity: clampQuantity(quantity, line.maxQuantity) } : line))
}

export function removeLine(lines: CartLine[], id: string): CartLine[] {
  return lines.filter((line) => line.id !== id)
}

export function itemCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0)
}

export function subtotalOf(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
}

export type PromoResult =
  | { ok: true; promo: PromoCode; discount: number }
  | { ok: false; reason: string }

export function validatePromo(code: string, subtotal: number, now: Date = new Date()): PromoResult {
  const normalised = code.trim().toUpperCase()
  if (!normalised) return { ok: false, reason: 'Enter a promo code.' }
  const promo = PROMO_CODES.find((p) => p.code === normalised)
  if (!promo) return { ok: false, reason: 'That code isn’t valid. Check the spelling and try again.' }
  if (promo.expiresAt && now.getTime() > new Date(promo.expiresAt).getTime()) {
    return { ok: false, reason: `${promo.code} has expired.` }
  }
  if (subtotal < promo.minSubtotal) {
    const needed = ((promo.minSubtotal - subtotal) / 100).toFixed(2)
    return { ok: false, reason: `Add $${needed} more to use ${promo.code}.` }
  }
  const discount =
    promo.kind === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.kind === 'fixed' ? Math.min(promo.value, subtotal) : 0
  return { ok: true, promo, discount }
}

export function shippingFor(method: DeliveryMethod, discountedSubtotal: number, promo: PromoCode | null): number {
  if (discountedSubtotal === 0) return 0
  if (promo?.kind === 'free-shipping') return 0
  if (method.id === 'standard' && discountedSubtotal >= FREE_SHIPPING_THRESHOLD) return 0
  return method.price
}

/** Single source of truth for order maths, shared by the cart, checkout and the mock API. */
export function computeTotals(
  lines: CartLine[],
  options: { deliveryMethod?: DeliveryMethodId; promoCode?: string | undefined; now?: Date } = {},
): CartTotals {
  const subtotal = subtotalOf(lines)
  const method = getDeliveryMethod(options.deliveryMethod ?? 'standard')
  let promo: PromoCode | null = null
  let discount = 0
  if (options.promoCode) {
    const result = validatePromo(options.promoCode, subtotal, options.now)
    if (result.ok) {
      promo = result.promo
      discount = result.discount
    }
  }
  const discounted = subtotal - discount
  const shipping = shippingFor(method, discounted, promo)
  const freeShippingRemaining = promo?.kind === 'free-shipping' ? 0 : Math.max(0, FREE_SHIPPING_THRESHOLD - discounted)
  return {
    subtotal,
    discount,
    shipping,
    total: discounted + shipping,
    promo,
    freeShippingRemaining: subtotal === 0 ? FREE_SHIPPING_THRESHOLD : freeShippingRemaining,
    itemCount: itemCount(lines),
  }
}
