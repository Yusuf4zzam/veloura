export interface CartLine {
  /** Unique per product + size + colour variant. */
  id: string
  productId: string
  slug: string
  name: string
  /** Integer cents, captured when the line was added. */
  unitPrice: number
  compareAtPrice?: number
  imageKey: string
  imageAlt: string
  size: string
  color: string
  quantity: number
  /** Units available for this size when added; caps the quantity. */
  maxQuantity: number
}

export interface PromoCode {
  code: string
  description: string
  kind: 'percent' | 'fixed' | 'free-shipping'
  /** Percent (0–100) or cents, depending on kind. */
  value: number
  /** Minimum merchandise subtotal in cents. */
  minSubtotal: number
  /** ISO date after which the code is no longer valid. */
  expiresAt?: string
}

export type DeliveryMethodId = 'standard' | 'express' | 'next-day'

export interface DeliveryMethod {
  id: DeliveryMethodId
  label: string
  eta: string
  /** Integer cents. */
  price: number
}

export interface CartTotals {
  subtotal: number
  discount: number
  shipping: number
  total: number
  promo: PromoCode | null
  /** Cents still needed for free standard shipping (0 when already free). */
  freeShippingRemaining: number
  itemCount: number
}
