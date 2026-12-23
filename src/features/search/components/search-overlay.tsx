import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Clock, Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSearchProducts } from '@/features/catalog/queries'
import { Price } from '@/shared/ui/price'
import { ProductImage } from '@/shared/ui/product-image'
import { Dialog, DialogOverlay } from '@/shared/ui/dialog'
import { rememberOpener, restoreOpener } from '@/shared/lib/focus-return'
import { useUiStore } from '@/shared/lib/ui-store'
import { SUGGESTED_SEARCHES, useRecentSearches } from '../store'

const ITEM_SELECTOR = '[data-search-item]'

function SearchBody({ onClose, inputRef }: { onClose: () => void; inputRef: RefObject<HTMLInputElement | null> }) {
  const [value, setValue] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { queries, record, remove, clear } = useRecentSearches()
  const trimmed = value.trim()
  const results = useSearchProducts(trimmed, 6)
  const searching = trimmed.length >= 2

  const submit = (query: string) => {
    const q = query.trim()
    if (q.length < 2) return
    record(q)
    onClose()
    navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  // Arrow keys move between the input and the result links while the overlay is open.
  useEffect(() => {
    const moveFocus = (event: KeyboardEvent, direction: 1 | -1) => {
      const items = [...(listRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? [])]
      if (items.length === 0) return
      event.preventDefault()
      const active = items.indexOf(document.activeElement as HTMLElement)
      if (active === -1) {
        ;(direction === 1 ? items[0] : items[items.length - 1])?.focus()
        return
      }
      const next = active + direction
      if (next < 0) inputRef.current?.focus()
      else items[Math.min(next, items.length - 1)]?.focus()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') moveFocus(event, 1)
      else if (event.key === 'ArrowUp') moveFocus(event, -1)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [inputRef])

  const chip = 'inline-flex min-h-11 items-center border border-line bg-white px-4 text-[0.8125rem] transition-colors motion-fast hover:border-ink'

  return (
    <div>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          submit(value)
        }}
        className="flex items-center gap-3 border-b border-ink"
      >
        <Search className="size-5 shrink-0 text-stone" strokeWidth={1.4} aria-hidden />
        <label htmlFor="search-input" className="sr-only">Search Veloura</label>
        <input
          ref={inputRef}
          id="search-input"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search coats, knitwear, bags…"
          className="h-16 min-w-0 flex-1 bg-transparent font-display text-2xl placeholder:text-stone-soft focus:outline-none focus-visible:outline-none sm:text-3xl [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button type="button" onClick={() => { setValue(''); inputRef.current?.focus() }} aria-label="Clear search" className="flex size-11 items-center justify-center transition-[background-color,scale] motion-fast hover:bg-sand-soft active:scale-95">
            <X className="size-5" aria-hidden />
          </button>
        ) : null}
      </form>

      <div ref={listRef} className="max-h-[60dvh] overflow-y-auto py-8" aria-live="polite">
        {searching ? (
          results.isError ? (
            <p role="alert" className="text-stone">We couldn’t search right now. Please try again.</p>
          ) : results.isPending ? (
            <p className="text-stone">Searching…</p>
          ) : results.data.items.length === 0 ? (
            <div>
              <p className="font-display text-2xl">No results for “{trimmed}”</p>
              <p className="mt-2 text-stone">Check the spelling or try a broader term such as “coat”, “linen” or “bag”.</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Suggested searches">
                {SUGGESTED_SEARCHES.slice(0, 4).map((suggestion) => (
                  <li key={suggestion}>
                    <button type="button" data-search-item className={chip} onClick={() => submit(suggestion)}>{suggestion}</button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div>
              <p className="mb-5 text-[0.8125rem] text-stone">{results.data.total} {results.data.total === 1 ? 'result' : 'results'}</p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
                {results.data.items.map((product) => (
                  <li key={product.id}>
                    <Link
                      to={`/products/${product.slug}`}
                      data-search-item
                      onClick={() => { record(trimmed); onClose() }}
                      className="group block"
                    >
                      <ProductImage imageKey={product.images[0]?.key ?? product.slug} alt="" sizes="(min-width: 1024px) 15vw, 45vw" imgClassName="transition-transform motion-image group-hover:scale-105" />
                      <span className="mt-3 block text-[0.875rem] leading-snug group-hover:underline">{product.name}</span>
                      <Price price={product.price} compareAtPrice={product.compareAtPrice} size="sm" />
                    </Link>
                  </li>
                ))}
              </ul>
              <button type="button" data-search-item onClick={() => submit(value)} className="mt-8 inline-flex min-h-11 items-center text-[0.75rem] font-medium uppercase tracking-[0.14em] underline underline-offset-[6px]">
                View all {results.data.total} results
              </button>
            </div>
          )
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            <section aria-labelledby="suggested-heading">
              <h2 id="suggested-heading" className="eyebrow mb-4">Suggested searches</h2>
              <ul className="flex flex-wrap gap-2">
                {SUGGESTED_SEARCHES.map((suggestion) => (
                  <li key={suggestion}>
                    <button type="button" data-search-item className={chip} onClick={() => submit(suggestion)}>{suggestion}</button>
                  </li>
                ))}
              </ul>
            </section>
            {queries.length > 0 ? (
              <section aria-labelledby="recent-heading">
                <div className="mb-4 flex items-center justify-between">
                  <h2 id="recent-heading" className="eyebrow">Recent searches</h2>
                  <button type="button" onClick={clear} className="min-h-11 text-[0.75rem] text-stone underline underline-offset-4 hover:text-ink">Clear all</button>
                </div>
                <ul>
                  {queries.map((query) => (
                    <li key={query} className="flex items-center justify-between">
                      <button type="button" data-search-item onClick={() => submit(query)} className="flex min-h-11 flex-1 items-center gap-3 text-left text-[0.9375rem]">
                        <Clock className="size-4 text-stone" aria-hidden /> {query}
                      </button>
                      <button type="button" onClick={() => remove(query)} aria-label={`Remove “${query}” from recent searches`} className="flex size-11 items-center justify-center text-stone hover:text-ink">
                        <X className="size-4" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}

export function SearchOverlay() {
  const inputRef = useRef<HTMLInputElement>(null)
  const open = useUiStore((state) => state.searchOpen)
  const setOpen = useUiStore((state) => state.setSearchOpen)

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === '/' && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault()
        rememberOpener()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={restoreOpener}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            inputRef.current?.focus()
          }}
          className="v-sheet-top fixed inset-x-0 top-0 z-50 max-h-dvh bg-paper shadow-2xl"
        >
          <DialogPrimitive.Title className="sr-only">Search</DialogPrimitive.Title>
          <div className="container-v relative pb-2 pt-6 sm:pt-10">
            <DialogPrimitive.Close aria-label="Close search" className="absolute right-3 top-2 flex size-11 items-center justify-center transition-[background-color,scale] motion-fast hover:bg-sand-soft active:scale-95 sm:right-6 sm:top-3">
              <X className="size-5" strokeWidth={1.5} aria-hidden />
            </DialogPrimitive.Close>
            <div className="mx-auto max-w-5xl pt-6 sm:pt-4">
              <SearchBody onClose={() => setOpen(false)} inputRef={inputRef} />
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </Dialog>
  )
}
