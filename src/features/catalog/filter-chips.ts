import { CATEGORY_META, COLLECTION_META, PRICE_RANGE } from './taxonomy'
import type { ProductFilters } from './types'

export interface Chip {
  key: string
  label: string
  remove: Partial<ProductFilters>
}

export function buildChips(filters: ProductFilters): Chip[] {
  const chips: Chip[] = []
  if (filters.collection) chips.push({ key: 'collection', label: COLLECTION_META[filters.collection].name, remove: { collection: undefined } })
  for (const category of filters.categories) {
    chips.push({ key: `category-${category}`, label: CATEGORY_META[category].name, remove: { categories: filters.categories.filter((c) => c !== category) } })
  }
  for (const size of filters.sizes) {
    chips.push({ key: `size-${size}`, label: size === 'One Size' ? 'One size' : `Size ${size}`, remove: { sizes: filters.sizes.filter((s) => s !== size) } })
  }
  for (const color of filters.colors) {
    chips.push({ key: `color-${color}`, label: color, remove: { colors: filters.colors.filter((c) => c !== color) } })
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const low = filters.minPrice ?? PRICE_RANGE.min
    const high = filters.maxPrice
    chips.push({
      key: 'price',
      label: high === undefined ? `$${low}+` : `$${low} – $${high}`,
      remove: { minPrice: undefined, maxPrice: undefined },
    })
  }
  if (filters.availability === 'in-stock') chips.push({ key: 'stock', label: 'In stock', remove: { availability: 'all' } })
  return chips
}
