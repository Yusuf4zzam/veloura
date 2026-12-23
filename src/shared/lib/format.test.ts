import { describe, expect, it } from 'vitest'
import { discountPercent, formatPrice, pluralize } from './format'

describe('format', () => {
  it('formats integer cents as dollars', () => {
    expect(formatPrice(39_800)).toBe('$398.00')
    expect(formatPrice(4_950)).toBe('$49.50')
    expect(formatPrice(39_800, { whole: true })).toBe('$398')
    expect(formatPrice(4_950, { whole: true })).toBe('$49.50')
  })

  it('pluralises with an optional custom plural', () => {
    expect(pluralize(1, 'product')).toBe('1 product')
    expect(pluralize(40, 'product')).toBe('40 products')
    expect(pluralize(2, 'colour', 'colours')).toBe('2 colours')
  })

  it('rounds the discount percentage', () => {
    expect(discountPercent(7_500, 10_000)).toBe(25)
    expect(discountPercent(6_700, 10_000)).toBe(33)
  })
})
