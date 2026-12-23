import { CATEGORY_META } from './taxonomy'
import type { Product, ProductFilters, ProductPage, ProductQuery, SortKey } from './types'

export const PAGE_SIZE = 12

export const EMPTY_FILTERS: ProductFilters = {
  categories: [],
  sizes: [],
  colors: [],
  availability: 'all',
}

export function totalStock(product: Product): number {
  return Object.values(product.stock).reduce((sum, units) => sum + units, 0)
}

export function stockFor(product: Product, size: string): number {
  return product.stock[size] ?? 0
}

export function isInStock(product: Product): boolean {
  return totalStock(product) > 0
}

export function isOnSale(product: Product): boolean {
  return product.compareAtPrice !== undefined && product.compareAtPrice > product.price
}

/** True when a product needs an explicit size choice before it can be bought. */
export function requiresSize(product: Product): boolean {
  return !(product.sizes.length === 1 && product.sizes[0] === 'One Size')
}

function tokenize(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean)
}

/**
 * Relevance of a product to a free-text query. Every token must match somewhere,
 * otherwise the product is excluded (score 0). Name matches outweigh tags and copy.
 */
export function searchScore(product: Product, query: string): number {
  const tokens = tokenize(query)
  if (tokens.length === 0) return 1
  const name = product.name.toLowerCase()
  const category = CATEGORY_META[product.category].name.toLowerCase()
  const tags = product.tags.join(' ').toLowerCase()
  const description = product.description.toLowerCase()
  const colors = product.colors.map((c) => c.name.toLowerCase()).join(' ')

  let score = 0
  for (const token of tokens) {
    let tokenScore = 0
    if (name.includes(token)) tokenScore += 6
    if (category.includes(token)) tokenScore += 4
    if (tags.includes(token)) tokenScore += 3
    if (colors.includes(token)) tokenScore += 2
    if (description.includes(token)) tokenScore += 1
    if (tokenScore === 0) return 0
    score += tokenScore
  }
  return score
}

export function matchesFilters(product: Product, filters: ProductFilters): boolean {
  if (filters.categories.length > 0 && !filters.categories.includes(product.category)) return false

  if (filters.sizes.length > 0 && !filters.sizes.some((size) => stockFor(product, size) > 0)) return false

  if (filters.colors.length > 0 && !product.colors.some((color) => filters.colors.includes(color.name))) return false

  const dollars = product.price / 100
  if (filters.minPrice !== undefined && dollars < filters.minPrice) return false
  if (filters.maxPrice !== undefined && dollars > filters.maxPrice) return false

  if (filters.availability === 'in-stock' && !isInStock(product)) return false

  switch (filters.collection) {
    case 'new-arrivals':
      if (!product.isNew) return false
      break
    case 'best-sellers':
      if (!product.bestSeller) return false
      break
    case 'featured':
      if (!product.featured) return false
      break
    case 'sale':
      if (!isOnSale(product)) return false
      break
    case undefined:
      break
  }

  if (filters.query && searchScore(product, filters.query) === 0) return false
  return true
}

function featuredRank(product: Product): number {
  return (product.featured ? 3 : 0) + (product.bestSeller ? 2 : 0) + product.unitsSold / 1000
}

export function sortProducts(products: Product[], sort: SortKey, query?: string): Product[] {
  const sorted = [...products]
  switch (sort) {
    case 'newest':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name))
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name))
    case 'best-selling':
      return sorted.sort((a, b) => b.unitsSold - a.unitsSold)
    case 'featured':
      if (query) {
        return sorted.sort((a, b) => searchScore(b, query) - searchScore(a, query) || featuredRank(b) - featuredRank(a))
      }
      return sorted.sort((a, b) => featuredRank(b) - featuredRank(a))
  }
}

export function queryProducts(products: Product[], query: ProductQuery): ProductPage {
  const matching = sortProducts(
    products.filter((product) => matchesFilters(product, query)),
    query.sort,
    query.query,
  )
  const pageCount = Math.max(1, Math.ceil(matching.length / query.pageSize))
  const page = Math.min(Math.max(1, query.page), pageCount)
  const start = (page - 1) * query.pageSize
  return {
    items: matching.slice(start, start + query.pageSize),
    total: matching.length,
    page,
    pageSize: query.pageSize,
    pageCount,
  }
}

/** Related products: same category first, then shared tags, never the product itself. */
export function relatedProducts(products: Product[], product: Product, limit = 4): Product[] {
  const score = (candidate: Product): number => {
    const sharedTags = candidate.tags.filter((tag) => product.tags.includes(tag)).length
    return (candidate.category === product.category ? 10 : 0) + sharedTags * 2 + (isInStock(candidate) ? 1 : 0)
  }
  return products
    .filter((candidate) => candidate.id !== product.id)
    .sort((a, b) => score(b) - score(a) || b.unitsSold - a.unitsSold)
    .slice(0, limit)
}

export function countActiveFilters(filters: ProductFilters): number {
  return (
    filters.categories.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0) +
    (filters.availability === 'in-stock' ? 1 : 0) +
    (filters.collection ? 1 : 0)
  )
}

export function buildQuery(overrides: Partial<ProductQuery> = {}): ProductQuery {
  return { ...EMPTY_FILTERS, sort: 'featured', page: 1, pageSize: PAGE_SIZE, ...overrides }
}
