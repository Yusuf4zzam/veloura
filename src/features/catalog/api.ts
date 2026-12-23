import { api } from '@/shared/lib/api'
import { PAGE_SIZE } from './domain'
import { toSearchParams } from './query-params'
import type { CategorySummary, Product, ProductPage, ProductQuery, Review } from './types'

export function fetchProducts(query: ProductQuery, signal?: AbortSignal): Promise<ProductPage> {
  const params = toSearchParams(query)
  if (query.pageSize !== PAGE_SIZE) params.set('pageSize', String(query.pageSize))
  return api<ProductPage>(`/products?${params}`, signal ? { signal } : {})
}

export interface ProductDetail {
  product: Product
  reviews: Review[]
  inStock: boolean
}

export function fetchProduct(slug: string, signal?: AbortSignal): Promise<ProductDetail> {
  return api<ProductDetail>(`/products/${encodeURIComponent(slug)}`, signal ? { signal } : {})
}

export function fetchRelated(slug: string, signal?: AbortSignal): Promise<{ items: Product[] }> {
  return api<{ items: Product[] }>(`/products/${encodeURIComponent(slug)}/related`, signal ? { signal } : {})
}

export function fetchCategories(signal?: AbortSignal): Promise<{ items: CategorySummary[] }> {
  return api<{ items: CategorySummary[] }>('/categories', signal ? { signal } : {})
}

export function searchProducts(q: string, limit: number, signal?: AbortSignal): Promise<{ items: Product[]; total: number; query: string }> {
  return api(`/search?${new URLSearchParams({ q, limit: String(limit) })}`, signal ? { signal } : {})
}
