import type { CategorySlug, ColorOption, CollectionKey, SortKey } from './types'

export const CATEGORY_META: Record<CategorySlug, { name: string; description: string; imageKey: string; group: 'clothing' | 'accessories' }> = {
  outerwear: { name: 'Outerwear', description: 'Trenches, overcoats and tailoring built to be worn for years.', imageKey: 'collection-outerwear', group: 'clothing' },
  knitwear: { name: 'Knitwear', description: 'Merino, mohair and cotton knits with a considered, relaxed shape.', imageKey: 'collection-knitwear', group: 'clothing' },
  dresses: { name: 'Dresses', description: 'Fluid silhouettes in linen, chiffon and cotton for warm days.', imageKey: 'collection-dresses', group: 'clothing' },
  tops: { name: 'Tops & Shirts', description: 'Crisp poplin and fine-gauge basics that anchor a wardrobe.', imageKey: 'collection-tailoring', group: 'clothing' },
  trousers: { name: 'Trousers', description: 'Linen and wide-leg cuts with easy, elegant drape.', imageKey: 'collection-tailoring', group: 'clothing' },
  bags: { name: 'Bags', description: 'Structured leather bags finished by hand in small runs.', imageKey: 'collection-outerwear', group: 'accessories' },
  eyewear: { name: 'Eyewear', description: 'Acetate and metal frames with UV400 lenses.', imageKey: 'collection-outerwear', group: 'accessories' },
  footwear: { name: 'Footwear', description: 'Suede and leather boots on resoleable soles.', imageKey: 'collection-outerwear', group: 'accessories' },
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'best-selling', label: 'Best selling' },
]

export const COLLECTION_META: Record<CollectionKey, { name: string; description: string }> = {
  'new-arrivals': { name: 'New Arrivals', description: 'The latest pieces to join the Veloura wardrobe.' },
  'best-sellers': { name: 'Best Sellers', description: 'The pieces our customers return to again and again.' },
  featured: { name: 'The Edit', description: 'Our editors’ selection of the season.' },
  sale: { name: 'Seasonal Edit', description: 'Selected pieces at a considered reduction.' },
}

/** Colour swatches. Names are the single source of truth used by products and filters. */
export const COLOR_HEX: Record<string, string> = {
  Ivory: '#eee8da',
  Cream: '#f1e8d6',
  White: '#f8f7f3',
  Champagne: '#e3d0b0',
  Sand: '#d6c6aa',
  Stone: '#c9bfae',
  Dove: '#b8b3b0',
  Grey: '#a39f98',
  Slate: '#5f6670',
  Black: '#1b1b1b',
  Cocoa: '#5b3f31',
  Espresso: '#3a2619',
  Tobacco: '#7a5a3a',
  Cognac: '#9a5a2b',
  Chestnut: '#8a4b27',
  Tan: '#c4a07a',
  Camel: '#b98b5e',
  Terracotta: '#b45a3c',
  Burgundy: '#4f2a28',
  Ochre: '#c08a2e',
  Saffron: '#e0a526',
  Sage: '#9fb1a0',
  Olive: '#5f6246',
  Teal: '#1f6b72',
  Navy: '#1f2a3f',
  Indigo: '#2f4668',
  Orchid: '#a56c97',
  Mauve: '#bca1a5',
  Tortoise: '#6b4423',
  Crystal: '#e6dfd2',
  Gold: '#bfa05a',
}

export function colorOption(name: string): ColorOption {
  const hex = COLOR_HEX[name]
  if (!hex) throw new Error(`Unknown colour "${name}"`)
  return { name, hex }
}

export const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL']
export const FOOTWEAR_SIZES = ['37', '38', '39', '40', '41']
export const SIZE_ORDER = [...CLOTHING_SIZES, ...FOOTWEAR_SIZES, 'One Size']

/** Colours offered in the shop filter. A test guarantees every catalogue colour is listed here. */
export const FILTER_COLORS = [
  'Black', 'White', 'Ivory', 'Cream', 'Champagne', 'Stone', 'Sand', 'Dove', 'Grey', 'Tan', 'Camel', 'Tobacco',
  'Cognac', 'Chestnut', 'Cocoa', 'Espresso', 'Terracotta', 'Burgundy', 'Ochre', 'Saffron', 'Gold', 'Sage', 'Olive',
  'Teal', 'Indigo', 'Navy', 'Mauve', 'Orchid', 'Tortoise', 'Crystal',
]

export const PRICE_RANGE = { min: 0, max: 550, step: 10 } as const
