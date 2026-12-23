import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ProductGrid, ProductGridSkeleton } from '@/features/catalog/components/product-grid'
import { parseProductQuery, toSearchParams } from '@/features/catalog/query-params'
import { useProducts } from '@/features/catalog/queries'
import { SORT_OPTIONS } from '@/features/catalog/taxonomy'
import type { SortKey } from '@/features/catalog/types'
import { useSeo } from '@/shared/hooks/use-seo'
import { pluralize } from '@/shared/lib/format'
import { Breadcrumbs } from '@/shared/ui/breadcrumbs'
import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { Input } from '@/shared/ui/input'
import { Pagination } from '@/shared/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SUGGESTED_SEARCHES, useRecentSearches } from './store'

function SearchForm({ initial, onSearch }: { initial: string; onSearch: (q: string) => void }) {
  const [draft, setDraft] = useState(initial)
  return (
    <form
      role="search"
      className="mt-8 flex max-w-2xl gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (draft.trim().length >= 2) onSearch(draft.trim())
      }}
    >
      <label htmlFor="search-page-input" className="sr-only">Search products</label>
      <Input
        id="search-page-input"
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Search by name, category or description"
        className="min-w-0 flex-1"
      />
      <Button type="submit"><Search className="size-4" aria-hidden /> Search</Button>
    </form>
  )
}

export function SearchPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const query = useMemo(() => parseProductQuery(params), [params])
  const term = query.query ?? ''
  const record = useRecentSearches((state) => state.record)

  useSeo({ title: term ? `Search: ${term}` : 'Search', noindex: true })
  useEffect(() => {
    if (term) record(term)
  }, [term, record])

  const results = useProducts(query)
  const go = (next: { q?: string; sort?: SortKey; page?: number }) =>
    navigate(`/search?${toSearchParams({ ...query, query: next.q ?? term, sort: next.sort ?? query.sort, page: next.page ?? 1 })}`)

  return (
    <div className="container-v pb-8 pt-8 lg:pt-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Search' }]} />
      <h1 className="mt-6 text-5xl">{term ? <>Results for “{term}”</> : 'Search'}</h1>

      <SearchForm key={term} initial={term} onSearch={(q) => go({ q })} />

      {!term ? (
        <div className="mt-12">
          <p className="eyebrow mb-4">Suggested searches</p>
          <ul className="flex flex-wrap gap-2">
            {SUGGESTED_SEARCHES.map((suggestion) => (
              <li key={suggestion}>
                <Link to={`/search?q=${encodeURIComponent(suggestion)}`} className="inline-flex min-h-11 items-center border border-line bg-white px-4 text-[0.8125rem] hover:border-ink">{suggestion}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : results.isPending ? (
        <div className="mt-10"><ProductGridSkeleton count={8} /></div>
      ) : results.isError ? (
        <ErrorState error={results.error} title="Search is unavailable" onRetry={() => void results.refetch()} />
      ) : results.data.total === 0 ? (
        <EmptyState
          title={`No results for “${term}”`}
          description="Check the spelling, or try a broader term such as “coat”, “linen” or “leather”."
          action={
            <>
              {SUGGESTED_SEARCHES.slice(0, 3).map((suggestion) => (
                <Link key={suggestion} to={`/search?q=${encodeURIComponent(suggestion)}`} className="inline-flex min-h-11 items-center border border-line bg-white px-4 text-[0.8125rem] hover:border-ink">{suggestion}</Link>
              ))}
            </>
          }
        />
      ) : (
        <>
          <div className="mt-8 flex items-center justify-between border-y border-line py-3">
            <p role="status" className="text-[0.875rem] text-stone">{pluralize(results.data.total, 'result')}</p>
            <div className="flex items-center gap-3">
              <label htmlFor="search-sort" className="hidden text-[0.75rem] uppercase tracking-[0.14em] text-stone sm:block">Sort by</label>
              <Select value={query.sort} onValueChange={(value) => go({ sort: value as SortKey })}>
                <SelectTrigger id="search-sort" className="h-11 px-3 text-[0.8125rem] sm:w-52">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.value === 'featured' ? 'Relevance' : option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-10">
            <ProductGrid products={results.data.items} priorityCount={4} />
          </div>
          <Pagination page={results.data.page} pageCount={results.data.pageCount} hrefFor={(page) => `/search?${toSearchParams({ ...query, page })}`} />
        </>
      )}
    </div>
  )
}
