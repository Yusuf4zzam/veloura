import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query'
import { fetchCategories, fetchProduct, fetchProducts, fetchRelated, searchProducts } from './api'
import type { ProductQuery } from './types'

export const catalogKeys = {
  all: ['catalog'] as const,
  list: (query: ProductQuery) => ['catalog', 'list', query] as const,
  detail: (slug: string) => ['catalog', 'detail', slug] as const,
  related: (slug: string) => ['catalog', 'related', slug] as const,
  categories: ['catalog', 'categories'] as const,
  search: (q: string, limit: number) => ['catalog', 'search', q, limit] as const,
}

export function useProducts(query: ProductQuery) {
  return useQuery({
    queryKey: catalogKeys.list(query),
    queryFn: ({ signal }) => fetchProducts(query, signal),
    placeholderData: keepPreviousData,
  })
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: catalogKeys.detail(slug),
    queryFn: ({ signal }) => fetchProduct(slug, signal),
    retry: (count, error) => !(error instanceof Error && 'status' in error && error.status === 404) && count < 2,
  })
}

/** Fetches several product details in parallel (wishlist, recently viewed). */
export function useProductsBySlug(slugs: string[]) {
  return useQueries({
    queries: slugs.map((slug) => ({
      queryKey: catalogKeys.detail(slug),
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchProduct(slug, signal),
      staleTime: 60_000,
    })),
  })
}

export function useRelatedProducts(slug: string) {
  return useQuery({ queryKey: catalogKeys.related(slug), queryFn: ({ signal }) => fetchRelated(slug, signal) })
}

export function useCategories() {
  return useQuery({ queryKey: catalogKeys.categories, queryFn: ({ signal }) => fetchCategories(signal), staleTime: 5 * 60_000 })
}

export function useSearchProducts(q: string, limit = 6) {
  const trimmed = q.trim()
  return useQuery({
    queryKey: catalogKeys.search(trimmed, limit),
    queryFn: ({ signal }) => searchProducts(trimmed, limit, signal),
    enabled: trimmed.length >= 2,
    placeholderData: keepPreviousData,
  })
}
