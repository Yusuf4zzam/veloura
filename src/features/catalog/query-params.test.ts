import { describe, expect, it } from 'vitest'
import { buildQuery } from './domain'
import { parseProductQuery, toSearchParams } from './query-params'

describe('parseProductQuery', () => {
  it('returns defaults for an empty URL', () => {
    expect(parseProductQuery(new URLSearchParams())).toEqual(buildQuery())
  })

  it('parses every filter from the URL', () => {
    const query = parseProductQuery(
      new URLSearchParams('category=knitwear,bags&size=M,L&color=Black&min=50&max=300&stock=in&sort=price-desc&page=2&q=wool&collection=sale'),
    )
    expect(query).toMatchObject({
      categories: ['knitwear', 'bags'],
      sizes: ['M', 'L'],
      colors: ['Black'],
      minPrice: 50,
      maxPrice: 300,
      availability: 'in-stock',
      sort: 'price-desc',
      page: 2,
      query: 'wool',
      collection: 'sale',
    })
  })

  it('ignores unknown categories, sorts, collections and malformed numbers', () => {
    const query = parseProductQuery(new URLSearchParams('category=hats,bags&sort=cheapest&collection=none&min=abc&max=-5&page=0'))
    expect(query.categories).toEqual(['bags'])
    expect(query.sort).toBe('featured')
    expect(query.collection).toBeUndefined()
    expect(query.minPrice).toBeUndefined()
    expect(query.maxPrice).toBeUndefined()
    expect(query.page).toBe(1)
  })
})

describe('toSearchParams', () => {
  it('omits defaults so the default shop URL has no query string', () => {
    expect(toSearchParams(buildQuery()).toString()).toBe('')
  })

  it('round-trips a populated query', () => {
    const original = buildQuery({
      categories: ['outerwear'],
      sizes: ['S'],
      colors: ['Camel'],
      minPrice: 100,
      maxPrice: 400,
      availability: 'in-stock',
      sort: 'newest',
      page: 3,
    })
    expect(parseProductQuery(toSearchParams(original))).toEqual(original)
  })
})
