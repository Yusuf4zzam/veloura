import { describe, expect, it } from 'vitest'
import { makeCartItem } from '@/test/fixtures'
import {
  addToLines,
  clampQuantity,
  computeTotals,
  DELIVERY_METHODS,
  FREE_SHIPPING_THRESHOLD,
  itemCount,
  makeLineId,
  MAX_PER_LINE,
  removeLine,
  setLineQuantity,
  shippingFor,
  subtotalOf,
  validatePromo,
} from './domain'
import type { CartLine } from './types'

const standard = DELIVERY_METHODS[0]!
const NOW = new Date('2026-12-22T12:00:00Z')

function lineWith(overrides: Parameters<typeof makeCartItem>[0], quantity: number): CartLine {
  const item = makeCartItem(overrides)
  return { ...item, id: makeLineId(item.productId, item.size, item.color), quantity }
}

describe('clampQuantity', () => {
  it('keeps quantity between 1 and the smaller of stock and the per-line limit', () => {
    expect(clampQuantity(0, 5)).toBe(1)
    expect(clampQuantity(3, 5)).toBe(3)
    expect(clampQuantity(9, 5)).toBe(5)
    expect(clampQuantity(50, 99)).toBe(MAX_PER_LINE)
    expect(clampQuantity(2.9, 5)).toBe(2)
  })
})

describe('addToLines', () => {
  it('adds a new variant as its own line', () => {
    const lines = addToLines([], makeCartItem(), 2)
    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatchObject({ id: 'p-1:M:Black', quantity: 2 })
  })

  it('merges the same variant into one line', () => {
    const once = addToLines([], makeCartItem(), 1)
    const twice = addToLines(once, makeCartItem(), 2)
    expect(twice).toHaveLength(1)
    expect(twice[0]?.quantity).toBe(3)
  })

  it('keeps different sizes and colours of one product as separate lines', () => {
    let lines = addToLines([], makeCartItem({ size: 'M' }), 1)
    lines = addToLines(lines, makeCartItem({ size: 'S' }), 1)
    lines = addToLines(lines, makeCartItem({ color: 'Camel' }), 1)
    expect(lines.map((l) => l.id)).toEqual(['p-1:M:Black', 'p-1:S:Black', 'p-1:M:Camel'])
  })

  it('never exceeds the available stock when merging', () => {
    const lines = addToLines(addToLines([], makeCartItem({ maxQuantity: 3 }), 2), makeCartItem({ maxQuantity: 3 }), 5)
    expect(lines[0]?.quantity).toBe(3)
  })

  it('does not mutate the previous lines', () => {
    const before = addToLines([], makeCartItem(), 1)
    addToLines(before, makeCartItem(), 1)
    expect(before[0]?.quantity).toBe(1)
  })
})

describe('setLineQuantity and removeLine', () => {
  const lines = [lineWith({}, 2), lineWith({ size: 'S', maxQuantity: 2 }, 1)]

  it('updates a quantity within limits', () => {
    expect(setLineQuantity(lines, 'p-1:M:Black', 4)[0]?.quantity).toBe(4)
    expect(setLineQuantity(lines, 'p-1:M:Black', 99)[0]?.quantity).toBe(5)
    expect(setLineQuantity(lines, 'p-1:S:Black', 99)[1]?.quantity).toBe(2)
  })

  it('removes the line when the quantity drops to zero', () => {
    expect(setLineQuantity(lines, 'p-1:M:Black', 0).map((l) => l.id)).toEqual(['p-1:S:Black'])
  })

  it('removes a line by id', () => {
    expect(removeLine(lines, 'p-1:S:Black')).toHaveLength(1)
  })
})

describe('totals', () => {
  const lines = [lineWith({ unitPrice: 10_000 }, 2), lineWith({ productId: 'p-2', unitPrice: 5_050 }, 1)]

  it('sums subtotal and item count in integer cents', () => {
    expect(subtotalOf(lines)).toBe(25_050)
    expect(itemCount(lines)).toBe(3)
  })

  it('has zero totals for an empty bag', () => {
    expect(computeTotals([])).toMatchObject({ subtotal: 0, shipping: 0, total: 0, itemCount: 0 })
  })

  it('charges standard shipping under the free-shipping threshold', () => {
    const totals = computeTotals([lineWith({ unitPrice: 10_000 }, 1)])
    expect(totals.shipping).toBe(standard.price)
    expect(totals.total).toBe(10_000 + standard.price)
    expect(totals.freeShippingRemaining).toBe(FREE_SHIPPING_THRESHOLD - 10_000)
  })

  it('makes standard shipping free at the threshold but still charges faster methods', () => {
    const big = [lineWith({ unitPrice: FREE_SHIPPING_THRESHOLD }, 1)]
    expect(computeTotals(big).shipping).toBe(0)
    expect(computeTotals(big, { deliveryMethod: 'express' }).shipping).toBe(1_800)
  })

  it('applies the discount before the free-shipping check', () => {
    const justOver = [lineWith({ unitPrice: 21_000 }, 1)]
    expect(computeTotals(justOver).shipping).toBe(0)
    const discounted = computeTotals(justOver, { promoCode: 'LOYAL20', now: NOW })
    expect(discounted.discount).toBe(2_000)
    expect(discounted.subtotal - discounted.discount).toBe(19_000)
    expect(discounted.shipping).toBe(standard.price)
    expect(discounted.total).toBe(19_000 + standard.price)
  })

  it('ignores an invalid promo code instead of throwing', () => {
    expect(computeTotals(lines, { promoCode: 'NOPE' })).toMatchObject({ discount: 0, promo: null })
  })
})

describe('validatePromo', () => {
  it('applies percentage codes with rounding to whole cents', () => {
    const result = validatePromo('welcome10', 12_345, NOW)
    expect(result).toMatchObject({ ok: true, discount: 1_235 })
  })

  it('is case- and whitespace-insensitive', () => {
    expect(validatePromo('  loyal20 ', 15_000, NOW).ok).toBe(true)
  })

  it('caps fixed discounts at the subtotal', () => {
    expect(validatePromo('LOYAL20', 10_000, NOW)).toMatchObject({ ok: true, discount: 2_000 })
  })

  it('rejects empty and unknown codes with a helpful message', () => {
    expect(validatePromo('', 10_000, NOW)).toEqual({ ok: false, reason: 'Enter a promo code.' })
    expect(validatePromo('BOGUS', 10_000, NOW)).toMatchObject({ ok: false })
  })

  it('enforces the minimum spend and says how much more is needed', () => {
    const result = validatePromo('VELOURA15', 10_000, NOW)
    expect(result).toMatchObject({ ok: false })
    expect(result.ok ? '' : result.reason).toContain('$50.00')
  })

  it('rejects expired codes', () => {
    const result = validatePromo('SUMMER25', 20_000, NOW)
    expect(result).toMatchObject({ ok: false })
    expect(result.ok ? '' : result.reason).toContain('expired')
  })

  it('free-shipping codes discount nothing but waive delivery', () => {
    const result = validatePromo('FREESHIP', 5_000, NOW)
    expect(result).toMatchObject({ ok: true, discount: 0 })
    const totals = computeTotals([lineWith({ unitPrice: 5_000 }, 1)], { promoCode: 'FREESHIP', deliveryMethod: 'express', now: NOW })
    expect(totals.shipping).toBe(0)
  })
})

describe('shippingFor', () => {
  it('is free for an empty bag', () => {
    expect(shippingFor(standard, 0, null)).toBe(0)
  })
})
