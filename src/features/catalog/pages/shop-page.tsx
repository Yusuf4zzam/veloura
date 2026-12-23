import { DialogClose } from '@/shared/ui/dialog'
import { SlidersHorizontal } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useSeo } from '@/shared/hooks/use-seo'
import { pluralize } from '@/shared/lib/format'
import { cn } from '@/shared/lib/cn'
import { Breadcrumbs } from '@/shared/ui/breadcrumbs'
import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Sheet, SheetContent } from '@/shared/ui/sheet'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { Pagination } from '@/shared/ui/pagination'
import { ActiveFilters } from '../components/active-filters'
import { FilterPanel } from '../components/filter-panel'
import { ProductGrid, ProductGridSkeleton } from '../components/product-grid'
import { countActiveFilters, EMPTY_FILTERS } from '../domain'
import { parseProductQuery, toSearchParams } from '../query-params'
import { useCategories, useProducts } from '../queries'
import { CATEGORY_META, COLLECTION_META, SORT_OPTIONS } from '../taxonomy'
import type { ProductFilters, SortKey } from '../types'

function pickFilters(query: ProductFilters): ProductFilters {
  return {
    categories: query.categories,
    sizes: query.sizes,
    colors: query.colors,
    availability: query.availability,
    ...(query.minPrice !== undefined ? { minPrice: query.minPrice } : {}),
    ...(query.maxPrice !== undefined ? { maxPrice: query.maxPrice } : {}),
    ...(query.collection ? { collection: query.collection } : {}),
  }
}

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => parseProductQuery(params), [params])
  const filters = useMemo(() => pickFilters(query), [query])
  const [drawerOpen, setDrawerOpen] = useState(false)

  const products = useProducts(query)
  const categories = useCategories()

  const update = useCallback(
    (patch: Partial<ProductFilters> & { sort?: SortKey }) => {
      const next = { ...query, ...patch, page: 1 }
      setParams(toSearchParams(next), { preventScrollReset: true })
    },
    [query, setParams],
  )

  const clearAll = () => setParams(toSearchParams({ ...query, ...EMPTY_FILTERS, collection: undefined, minPrice: undefined, maxPrice: undefined, page: 1 }), { preventScrollReset: true })

  const singleCategory = query.categories.length === 1 ? query.categories[0] : undefined
  const title = query.collection ? COLLECTION_META[query.collection].name : singleCategory ? CATEGORY_META[singleCategory].name : 'Shop all'
  const description = query.collection
    ? COLLECTION_META[query.collection].description
    : singleCategory
      ? CATEGORY_META[singleCategory].description
      : 'Tailored outerwear, fine knitwear, linen trousers and leather accessories, designed to be worn season after season.'

  useSeo({
    title,
    description,
    canonicalPath: singleCategory && !query.collection ? `/shop?category=${singleCategory}` : query.collection ? `/shop?collection=${query.collection}` : '/shop',
  })

  const activeCount = countActiveFilters(filters)
  const total = products.data?.total
  const hrefFor = (page: number) => `/shop?${toSearchParams({ ...query, page })}`

  return (
    <div className="container-v pb-8 pt-8 lg:pt-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop', ...(title !== 'Shop all' ? { to: '/shop' } : {}) }, ...(title !== 'Shop all' ? [{ label: title }] : [])]} />

      <header className="mt-6 max-w-2xl">
        <h1 className="text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-4 text-stone">{description}</p>
      </header>

      <nav aria-label="Categories" className="no-scrollbar -mx-5 mt-8 overflow-x-auto px-5 md:mx-0 md:px-0">
        <ul className="flex gap-2 md:flex-wrap">
          {[{ slug: undefined, name: 'All' }, ...Object.entries(CATEGORY_META).map(([slug, meta]) => ({ slug, name: meta.name }))].map((item) => {
            const active = item.slug === undefined ? query.categories.length === 0 : query.categories.length === 1 && query.categories[0] === item.slug
            return (
              <li key={item.name}>
                <Link
                  to={item.slug ? `/shop?category=${item.slug}` : '/shop'}
                  aria-current={active ? 'page' : undefined}
                  className={cn('flex h-11 items-center whitespace-nowrap border px-5 text-[0.75rem] font-medium uppercase tracking-[0.14em] transition-colors motion-fast', active ? 'border-ink bg-ink text-paper' : 'border-line bg-white hover:border-ink')}
                >
                  {item.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-y border-line py-3">
        <p className="whitespace-nowrap text-[0.875rem] text-stone" aria-live="polite" role="status">
          {total === undefined ? 'Loading…' : pluralize(total, 'product')}
        </p>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <Button variant="outline" size="sm" className="shrink-0 lg:hidden" onClick={() => setDrawerOpen(true)}>
            <SlidersHorizontal className="size-4" aria-hidden />
            Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </Button>
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-none">
            <label htmlFor="sort" className="hidden text-[0.75rem] uppercase tracking-[0.14em] text-stone sm:block">Sort by</label>
            <Select value={query.sort} onValueChange={(value) => update({ sort: value as SortKey })}>
              <SelectTrigger id="sort" aria-label="Sort products" className="h-11 min-w-0 flex-1 px-3 text-[0.8125rem] sm:w-52 sm:flex-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {activeCount > 0 ? (
        <div className="mt-4">
          <ActiveFilters filters={filters} onChange={update} onClear={clearAll} />
        </div>
      ) : null}

      <div className="mt-8 grid gap-12 lg:grid-cols-[16rem_1fr]">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-3">
            <FilterPanel filters={filters} categories={categories.data?.items} onChange={update} idPrefix="side" />
          </div>
        </aside>

        <section aria-label="Products" aria-busy={products.isFetching}>
          {products.isPending ? (
            <ProductGridSkeleton count={12} />
          ) : products.isError ? (
            <ErrorState error={products.error} title="We couldn’t load the collection" onRetry={() => void products.refetch()} />
          ) : products.data.items.length === 0 ? (
            <EmptyState
              title="No pieces match your filters"
              description="Try removing a filter or widening the price range."
              action={<Button onClick={clearAll}>Clear filters</Button>}
            />
          ) : (
            <>
              <div className={cn('transition-opacity motion-base', products.isPlaceholderData && 'opacity-50')}>
                <ProductGrid products={products.data.items} priorityCount={4} />
              </div>
              <Pagination page={products.data.page} pageCount={products.data.pageCount} hrefFor={hrefFor} />
            </>
          )}
        </section>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          title="Filters"
          side="bottom"
          className="h-[92dvh]"
          footer={
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={clearAll} disabled={activeCount === 0}>Clear all</Button>
              <DialogClose asChild>
                <Button>{total === undefined ? 'Show results' : `Show ${pluralize(total, 'result')}`}</Button>
              </DialogClose>
            </div>
          }
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
            <FilterPanel filters={filters} categories={categories.data?.items} onChange={update} idPrefix="drawer" />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
