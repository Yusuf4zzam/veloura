import { X } from 'lucide-react'
import { buildChips } from '../filter-chips'
import type { ProductFilters } from '../types'

interface ActiveFiltersProps {
  filters: ProductFilters
  onChange: (patch: Partial<ProductFilters>) => void
  onClear: () => void
}

export function ActiveFilters({ filters, onChange, onClear }: ActiveFiltersProps) {
  const chips = buildChips(filters)
  if (chips.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-2" role="region" aria-label="Active filters">
      <ul className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => (
          <li key={chip.key}>
            <button
              type="button"
              onClick={() => onChange(chip.remove)}
              aria-label={`Remove filter: ${chip.label}`}
              className="inline-flex min-h-9 items-center gap-2 border border-line bg-white pl-3.5 pr-2.5 text-[0.8125rem] transition-colors motion-fast hover:border-ink"
            >
              {chip.label}
              <X className="size-3.5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onClear} className="min-h-9 px-2 text-[0.8125rem] underline underline-offset-4 hover:text-stone">
        Clear all
      </button>
    </div>
  )
}
