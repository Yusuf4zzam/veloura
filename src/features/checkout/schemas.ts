import { z } from 'zod'

export const COUNTRIES = ['United States', 'Canada', 'United Kingdom', 'Ireland', 'France', 'Germany', 'Netherlands', 'Australia'] as const

export const contactSchema = z.object({
  email: z.email('Enter a valid email address'),
  newsletter: z.boolean(),
})
export type ContactValues = z.infer<typeof contactSchema>

const phoneRegex = /^\+?[0-9 ()-]{7,20}$/

export const shippingSchema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name'),
  lastName: z.string().trim().min(1, 'Enter your last name'),
  address1: z.string().trim().min(3, 'Enter your street address'),
  address2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Enter your city'),
  region: z.string().trim().min(2, 'Enter your state or region'),
  postcode: z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/, 'Enter a valid postcode'),
  country: z.string().min(1, 'Select a country'),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || phoneRegex.test(value), 'Enter a valid phone number')
    .optional(),
})
export type ShippingValues = z.infer<typeof shippingSchema>

export const deliverySchema = z.object({
  method: z.enum(['standard', 'express', 'next-day']),
})
export type DeliveryValues = z.infer<typeof deliverySchema>

/** Luhn checksum, used to reject mistyped demo card numbers. */
export function passesLuhn(digits: string): boolean {
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i])
    if (double) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    double = !double
  }
  return sum % 10 === 0
}

export function parseExpiry(value: string): { month: number; year: number } | null {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim())
  if (!match) return null
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  return month >= 1 && month <= 12 ? { month, year } : null
}

export function isExpiryInFuture(value: string, now: Date = new Date()): boolean {
  const parsed = parseExpiry(value)
  if (!parsed) return false
  // A card is valid through the last day of its expiry month.
  return new Date(parsed.year, parsed.month, 0, 23, 59, 59).getTime() >= now.getTime()
}

export function cardBrand(digits: string): string {
  if (digits.startsWith('4')) return 'Visa'
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'Amex'
  return 'Card'
}

export const paymentSchema = z
  .object({
    method: z.enum(['cod', 'card']),
    cardName: z.string().trim(),
    cardNumber: z.string(),
    expiry: z.string(),
    cvc: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.method !== 'card') return
    const digits = values.cardNumber.replace(/\s+/g, '')
    if (values.cardName.length < 2) ctx.addIssue({ code: 'custom', path: ['cardName'], message: 'Enter the name on the card' })
    if (!/^\d{13,19}$/.test(digits) || !passesLuhn(digits)) {
      ctx.addIssue({ code: 'custom', path: ['cardNumber'], message: 'Enter a valid card number' })
    }
    if (!parseExpiry(values.expiry)) {
      ctx.addIssue({ code: 'custom', path: ['expiry'], message: 'Use the format MM/YY' })
    } else if (!isExpiryInFuture(values.expiry)) {
      ctx.addIssue({ code: 'custom', path: ['expiry'], message: 'This card has expired' })
    }
    if (!/^\d{3,4}$/.test(values.cvc)) ctx.addIssue({ code: 'custom', path: ['cvc'], message: 'Enter the 3 or 4 digit code' })
  })
export type PaymentValues = z.infer<typeof paymentSchema>

/** Server-side validation of the order payload (the mock API never trusts client prices). */
export const createOrderSchema = z.object({
  contactEmail: z.email(),
  newsletterOptIn: z.boolean(),
  shipping: shippingSchema,
  deliveryMethod: z.enum(['standard', 'express', 'next-day']),
  payment: z.object({
    method: z.enum(['cod', 'card']),
    cardBrand: z.string().optional(),
    cardLast4: z.string().regex(/^\d{4}$/).optional(),
  }),
  items: z
    .array(
      z.object({
        productId: z.string(),
        size: z.string(),
        color: z.string(),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1),
  promoCode: z.string().optional(),
})
