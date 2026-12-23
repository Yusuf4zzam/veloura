import { describe, expect, it } from 'vitest'
import { cardBrand, contactSchema, createOrderSchema, isExpiryInFuture, parseExpiry, passesLuhn, paymentSchema, shippingSchema } from './schemas'

const NOW = new Date('2026-12-22T12:00:00Z')

const validShipping = {
  firstName: 'Amelia',
  lastName: 'Hart',
  address1: '14 Linden Row',
  city: 'Portland',
  region: 'Oregon',
  postcode: '97205',
  country: 'United States',
}

describe('contactSchema', () => {
  it('accepts a valid email and rejects a malformed one', () => {
    expect(contactSchema.safeParse({ email: 'amelia@example.test', newsletter: false }).success).toBe(true)
    expect(contactSchema.safeParse({ email: 'amelia@', newsletter: false }).success).toBe(false)
  })
})

describe('shippingSchema', () => {
  it('accepts a complete address with optional fields omitted', () => {
    expect(shippingSchema.safeParse(validShipping).success).toBe(true)
  })

  it('reports each missing required field', () => {
    const result = shippingSchema.safeParse({ ...validShipping, firstName: '  ', city: '', postcode: '!' })
    expect(result.success).toBe(false)
    const paths = result.success ? [] : result.error.issues.map((issue) => issue.path[0])
    expect(paths).toEqual(expect.arrayContaining(['firstName', 'city', 'postcode']))
  })

  it('validates an optional phone number only when provided', () => {
    expect(shippingSchema.safeParse({ ...validShipping, phone: '' }).success).toBe(true)
    expect(shippingSchema.safeParse({ ...validShipping, phone: '+1 (503) 555-0142' }).success).toBe(true)
    expect(shippingSchema.safeParse({ ...validShipping, phone: 'call me' }).success).toBe(false)
  })
})

describe('card helpers', () => {
  it('validates card numbers with the Luhn checksum', () => {
    expect(passesLuhn('4242424242424242')).toBe(true)
    expect(passesLuhn('4242424242424241')).toBe(false)
  })

  it('parses MM/YY expiry dates', () => {
    expect(parseExpiry('08/29')).toEqual({ month: 8, year: 2029 })
    expect(parseExpiry('8/29')).toBeNull()
    expect(parseExpiry('13/29')).toBeNull()
  })

  it('treats a card as valid through the last day of its expiry month', () => {
    expect(isExpiryInFuture('12/26', NOW)).toBe(true)
    expect(isExpiryInFuture('11/26', NOW)).toBe(false)
    expect(isExpiryInFuture('01/27', NOW)).toBe(true)
  })

  it('detects the card brand from the leading digits', () => {
    expect(cardBrand('4242')).toBe('Visa')
    expect(cardBrand('5555')).toBe('Mastercard')
    expect(cardBrand('3782')).toBe('Amex')
    expect(cardBrand('6011')).toBe('Card')
  })
})

describe('paymentSchema', () => {
  const card = { method: 'card' as const, cardName: 'Amelia Hart', cardNumber: '4242 4242 4242 4242', expiry: '12/39', cvc: '123' }

  it('does not require card details for cash on delivery', () => {
    expect(paymentSchema.safeParse({ method: 'cod', cardName: '', cardNumber: '', expiry: '', cvc: '' }).success).toBe(true)
  })

  it('accepts a valid demo card, ignoring spaces in the number', () => {
    expect(paymentSchema.safeParse(card).success).toBe(true)
  })

  it('flags every invalid card field separately', () => {
    const result = paymentSchema.safeParse({ method: 'card', cardName: '', cardNumber: '1234', expiry: '2/2', cvc: '1' })
    const paths = result.success ? [] : result.error.issues.map((issue) => issue.path[0])
    expect(paths.sort()).toEqual(['cardName', 'cardNumber', 'cvc', 'expiry'])
  })

  it('rejects an expired card', () => {
    expect(paymentSchema.safeParse({ ...card, expiry: '01/20' }).success).toBe(false)
  })
})

describe('createOrderSchema', () => {
  const payload = {
    contactEmail: 'amelia@example.test',
    newsletterOptIn: false,
    shipping: validShipping,
    deliveryMethod: 'standard',
    payment: { method: 'cod' },
    items: [{ productId: 'p-1', size: 'M', color: 'Black', quantity: 1 }],
  }

  it('accepts a well-formed order', () => {
    expect(createOrderSchema.safeParse(payload).success).toBe(true)
  })

  it('requires at least one item and caps the quantity per line', () => {
    expect(createOrderSchema.safeParse({ ...payload, items: [] }).success).toBe(false)
    expect(createOrderSchema.safeParse({ ...payload, items: [{ ...payload.items[0], quantity: 11 }] }).success).toBe(false)
  })
})
