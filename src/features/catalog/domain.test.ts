import { describe, expect, it } from 'vitest'
import { SEED_PRODUCTS } from '@/mocks/seed/products'
import { makeProduct } from '@/test/fixtures'
import {
  buildQuery,
  countActiveFilters,
  EMPTY_FILTERS,
  isInStock,
  isOnSale,
  matchesFilters,
  queryProducts,
  relatedProducts,
  requiresSize,
  searchScore,
  sortProducts,
  stockFor,
} from './domain'

const coat = makeProduct({ id: 'coat', name: 'Wool Coat', price: 30_000, createdAt: '2026-03-01', unitsSold: 50, featured: true })
const knit = makeProduct({
  id: 'knit',
  name: 'Merino Jumper',
  category: 'knitwear',
  price: 12_000,
  createdAt: '2026-05-01',
  unitsSold: 400,
  bestSeller: true,
  colors: [{ name: 'Oatmeal', hex: '#d8ccbc' }],
  stock: { S: 0, M: 2, L: 2 },
  tags: ['wool'],
})
const bag = makeProduct({
  id: 'bag',
  name: 'Leather Tote',
  category: 'bags',
  price: 25_000,
  compareAtPrice: 32_000,
  createdAt: '2026-02-01',
  sizes: ['One Size'],
  stock: { 'One Size': 0 },
  colors: [{ name: 'Tan', hex: '#b5651d' }],
})
const catalogue = [coat, knit, bag]

describe('stock helpers', () => {
  it('reads stock per size and treats unknown sizes as unavailable', () => {
    expect(stockFor(coat, 'M')).toBe(5)
    expect(stockFor(coat, 'L')).toBe(0)
    expect(stockFor(coat, 'XXL')).toBe(0)
  })

  it('flags sold-out and discounted products', () => {
    expect(isInStock(coat)).toBe(true)
    expect(isInStock(bag)).toBe(false)
    expect(isOnSale(bag)).toBe(true)
    expect(isOnSale(coat)).toBe(false)
  })

  it('only asks for a size when the product has more than One Size', () => {
    expect(requiresSize(coat)).toBe(true)
    expect(requiresSize(bag)).toBe(false)
  })
})

describe('searchScore', () => {
  it('requires every token to match and ranks name matches above description matches', () => {
    expect(searchScore(coat, 'wool coat')).toBeGreaterThan(0)
    expect(searchScore(coat, 'wool jumper')).toBe(0)
    const descriptionOnly = makeProduct({ id: 'd', name: 'Plain Top', description: 'Cut like a jumper.' })
    expect(searchScore(knit, 'jumper')).toBeGreaterThan(searchScore(descriptionOnly, 'jumper'))
    expect(searchScore(descriptionOnly, 'jumper')).toBeGreaterThan(0)
  })

  it('matches category names and colours', () => {
    expect(searchScore(knit, 'knitwear')).toBeGreaterThan(0)
    expect(searchScore(knit, 'oatmeal')).toBeGreaterThan(0)
  })

  it('matches everything for an empty query', () => {
    expect(searchScore(coat, '   ')).toBeGreaterThan(0)
  })
})

describe('matchesFilters', () => {
  it('filters by category', () => {
    expect(matchesFilters(knit, { ...EMPTY_FILTERS, categories: ['knitwear'] })).toBe(true)
    expect(matchesFilters(coat, { ...EMPTY_FILTERS, categories: ['knitwear'] })).toBe(false)
  })

  it('filters by size using available stock, not the size list', () => {
    expect(matchesFilters(coat, { ...EMPTY_FILTERS, sizes: ['L'] })).toBe(false)
    expect(matchesFilters(knit, { ...EMPTY_FILTERS, sizes: ['L'] })).toBe(true)
  })

  it('filters by colour name', () => {
    expect(matchesFilters(knit, { ...EMPTY_FILTERS, colors: ['Oatmeal'] })).toBe(true)
    expect(matchesFilters(coat, { ...EMPTY_FILTERS, colors: ['Oatmeal'] })).toBe(false)
  })

  it('applies inclusive price bounds in whole dollars', () => {
    expect(matchesFilters(knit, { ...EMPTY_FILTERS, minPrice: 120, maxPrice: 120 })).toBe(true)
    expect(matchesFilters(coat, { ...EMPTY_FILTERS, maxPrice: 299 })).toBe(false)
    expect(matchesFilters(coat, { ...EMPTY_FILTERS, minPrice: 301 })).toBe(false)
  })

  it('hides sold-out products when only in-stock items are requested', () => {
    expect(matchesFilters(bag, { ...EMPTY_FILTERS, availability: 'in-stock' })).toBe(false)
    expect(matchesFilters(bag, EMPTY_FILTERS)).toBe(true)
  })

  it('supports the named collections', () => {
    expect(matchesFilters(bag, { ...EMPTY_FILTERS, collection: 'sale' })).toBe(true)
    expect(matchesFilters(coat, { ...EMPTY_FILTERS, collection: 'sale' })).toBe(false)
    expect(matchesFilters(knit, { ...EMPTY_FILTERS, collection: 'best-sellers' })).toBe(true)
    expect(matchesFilters(coat, { ...EMPTY_FILTERS, collection: 'featured' })).toBe(true)
  })

  it('combines filters with AND semantics', () => {
    const filters = { ...EMPTY_FILTERS, categories: ['knitwear' as const], colors: ['Tan'] }
    expect(matchesFilters(knit, filters)).toBe(false)
  })
})

describe('sortProducts', () => {
  const ids = (list: typeof catalogue) => list.map((p) => p.id)

  it('sorts by price in both directions', () => {
    expect(ids(sortProducts(catalogue, 'price-asc'))).toEqual(['knit', 'bag', 'coat'])
    expect(ids(sortProducts(catalogue, 'price-desc'))).toEqual(['coat', 'bag', 'knit'])
  })

  it('sorts newest first and best selling first', () => {
    expect(ids(sortProducts(catalogue, 'newest'))).toEqual(['knit', 'coat', 'bag'])
    expect(ids(sortProducts(catalogue, 'best-selling'))).toEqual(['knit', 'coat', 'bag'])
  })

  it('does not mutate its input', () => {
    const copy = [...catalogue]
    sortProducts(catalogue, 'price-asc')
    expect(catalogue).toEqual(copy)
  })

  it('ranks by relevance when a search query accompanies the featured sort', () => {
    expect(ids(sortProducts(catalogue, 'featured', 'tote'))[0]).toBe('bag')
  })
})

describe('queryProducts', () => {
  const many = Array.from({ length: 25 }, (_, i) => makeProduct({ id: `p${i}`, slug: `p${i}`, price: 10_000 + i * 100 }))

  it('paginates and reports totals', () => {
    const page = queryProducts(many, buildQuery({ sort: 'price-asc', page: 2, pageSize: 10 }))
    expect(page.total).toBe(25)
    expect(page.pageCount).toBe(3)
    expect(page.items).toHaveLength(10)
    expect(page.items[0]?.id).toBe('p10')
  })

  it('clamps an out-of-range page to the last page', () => {
    const page = queryProducts(many, buildQuery({ page: 99, pageSize: 10 }))
    expect(page.page).toBe(3)
    expect(page.items).toHaveLength(5)
  })

  it('returns one empty page when nothing matches', () => {
    const page = queryProducts(many, buildQuery({ categories: ['bags'] }))
    expect(page).toMatchObject({ total: 0, page: 1, pageCount: 1, items: [] })
  })
})

describe('relatedProducts', () => {
  it('prefers the same category and never returns the product itself', () => {
    const sibling = makeProduct({ id: 'sibling', slug: 'sibling' })
    const related = relatedProducts([coat, knit, bag, sibling], coat, 2)
    expect(related.map((p) => p.id)).not.toContain('coat')
    expect(related[0]?.id).toBe('sibling')
  })
})

describe('countActiveFilters', () => {
  it('counts each selected value and the price range once', () => {
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0)
    expect(
      countActiveFilters({ ...EMPTY_FILTERS, categories: ['bags', 'knitwear'], sizes: ['M'], minPrice: 50, maxPrice: 200, availability: 'in-stock' }),
    ).toBe(5)
  })
})

describe('seed catalogue', () => {
  it('meets the catalogue requirements', () => {
    expect(SEED_PRODUCTS.length).toBeGreaterThanOrEqual(30)
    expect(new Set(SEED_PRODUCTS.map((p) => p.category)).size).toBeGreaterThanOrEqual(5)
  })

  it('has unique ids and slugs', () => {
    expect(new Set(SEED_PRODUCTS.map((p) => p.id)).size).toBe(SEED_PRODUCTS.length)
    expect(new Set(SEED_PRODUCTS.map((p) => p.slug)).size).toBe(SEED_PRODUCTS.length)
  })

  it('has consistent variants, stock and pricing for every product', () => {
    for (const product of SEED_PRODUCTS) {
      expect(Number.isInteger(product.price), `${product.slug} price is integer cents`).toBe(true)
      if (product.compareAtPrice !== undefined) expect(product.compareAtPrice).toBeGreaterThan(product.price)
      expect(product.images.length, `${product.slug} images`).toBeGreaterThanOrEqual(1)
      for (const image of product.images) expect(image.alt.length).toBeGreaterThan(5)
      expect(product.colors.length).toBeGreaterThanOrEqual(1)
      expect(Object.keys(product.stock).sort()).toEqual([...product.sizes].sort())
    }
  })

  it('includes sale items and sold-out items so those states are reachable', () => {
    expect(SEED_PRODUCTS.some(isOnSale)).toBe(true)
    expect(SEED_PRODUCTS.some((p) => !isInStock(p))).toBe(true)
  })
})
