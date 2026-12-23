import { PAGE_SIZE } from './domain'
import { PRICE_RANGE, SORT_OPTIONS } from './taxonomy'
import type { CategorySlug, CollectionKey, ProductQuery, SortKey } from './types'
import { CATEGORY_SLUGS } from './types'

const COLLECTIONS: CollectionKey[] = ['new-arrivals', 'best-sellers', 'featured', 'sale']
const SORTS = SORT_OPTIONS.map((option) => option.value)

function list(params: URLSearchParams, key: string): string[] {
  const raw = params.get(key)
  return raw ? raw.split(',').map((v) => v.trim()).filter(Boolean) : []
}

function dollars(params: URLSearchParams, key: string): number | undefined {
  const raw = params.get(key)
  if (raw === null || raw === '') return undefined
  const value = Number(raw)
  return Number.isFinite(value) && value >= 0 ? Math.round(value) : undefined
}

/** Parses shop URL parameters into a validated query. Unknown or malformed values are ignored. */
export function parseProductQuery(params: URLSearchParams, pageSize = PAGE_SIZE): ProductQuery {
  const sort = params.get('sort')
  const collection = params.get('collection')
  const page = Number(params.get('page'))
  const query = params.get('q')?.trim()
  const minPrice = dollars(params, 'min')
  const maxPrice = dollars(params, 'max')
  return {
    categories: list(params, 'category').filter((c): c is CategorySlug => (CATEGORY_SLUGS as readonly string[]).includes(c)),
    sizes: list(params, 'size'),
    colors: list(params, 'color'),
    ...(minPrice !== undefined ? { minPrice } : {}),
    ...(maxPrice !== undefined ? { maxPrice } : {}),
    availability: params.get('stock') === 'in' ? 'in-stock' : 'all',
    ...(collection && COLLECTIONS.includes(collection as CollectionKey) ? { collection: collection as CollectionKey } : {}),
    ...(query ? { query } : {}),
    sort: sort && SORTS.includes(sort as SortKey) ? (sort as SortKey) : 'featured',
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize,
  }
}

/** Serialises a query to URL parameters, omitting every default so URLs stay short and canonical. */
export function toSearchParams(query: Omit<ProductQuery, 'pageSize'> & { pageSize?: number }): URLSearchParams {
  const params = new URLSearchParams()
  if (query.query) params.set('q', query.query)
  if (query.collection) params.set('collection', query.collection)
  if (query.categories.length) params.set('category', query.categories.join(','))
  if (query.sizes.length) params.set('size', query.sizes.join(','))
  if (query.colors.length) params.set('color', query.colors.join(','))
  if (query.minPrice !== undefined && query.minPrice > PRICE_RANGE.min) params.set('min', String(query.minPrice))
  if (query.maxPrice !== undefined && query.maxPrice < PRICE_RANGE.max) params.set('max', String(query.maxPrice))
  if (query.availability === 'in-stock') params.set('stock', 'in')
  if (query.sort !== 'featured') params.set('sort', query.sort)
  if (query.page > 1) params.set('page', String(query.page))
  return params
}
