import { http, HttpResponse } from 'msw'
import { PAGE_SIZE, queryProducts, relatedProducts, totalStock } from '@/features/catalog/domain'
import { parseProductQuery } from '@/features/catalog/query-params'
import { CATEGORY_META } from '@/features/catalog/taxonomy'
import type { CategorySummary } from '@/features/catalog/types'
import { CATEGORY_SLUGS } from '@/features/catalog/types'
import { getProductBySlug, getProducts, getReviews } from '../db'
import { HttpError, simulate } from './respond'

export const catalogHandlers = [
  http.get('/api/products', ({ request }) =>
    simulate(() => {
      const params = new URL(request.url).searchParams
      const pageSize = Math.min(48, Math.max(1, Number(params.get('pageSize')) || PAGE_SIZE))
      return queryProducts(getProducts(), parseProductQuery(params, pageSize))
    }),
  ),

  http.get('/api/products/:slug', ({ params }) =>
    simulate(() => {
      const product = getProductBySlug(String(params.slug))
      if (!product) throw new HttpError(404, 'We couldn’t find that product.')
      return { product, reviews: getReviews(product), inStock: totalStock(product) > 0 }
    }),
  ),

  http.get('/api/products/:slug/related', ({ params }) =>
    simulate(() => {
      const product = getProductBySlug(String(params.slug))
      if (!product) throw new HttpError(404, 'We couldn’t find that product.')
      return { items: relatedProducts(getProducts(), product, 4) }
    }),
  ),

  http.get('/api/categories', () =>
    simulate((): { items: CategorySummary[] } => ({
      items: CATEGORY_SLUGS.map((slug) => ({
        slug,
        name: CATEGORY_META[slug].name,
        description: CATEGORY_META[slug].description,
        imageKey: CATEGORY_META[slug].imageKey,
        count: getProducts().filter((product) => product.category === slug).length,
      })),
    })),
  ),

  http.get('/api/search', ({ request }) =>
    simulate(() => {
      const params = new URL(request.url).searchParams
      const limit = Math.min(24, Math.max(1, Number(params.get('limit')) || 6))
      const q = params.get('q')?.trim() ?? ''
      if (q.length === 0) return HttpResponse.json({ items: [], total: 0, query: q })
      const page = queryProducts(getProducts(), { ...parseProductQuery(new URLSearchParams({ q, sort: 'featured' }), limit) })
      return { items: page.items, total: page.total, query: q }
    }),
  ),
]
