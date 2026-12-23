export const CATEGORY_SLUGS = ['outerwear', 'knitwear', 'dresses', 'tops', 'trousers', 'bags', 'eyewear', 'footwear'] as const
export type CategorySlug = (typeof CATEGORY_SLUGS)[number]

/** `One Size` products never require a size choice. */
export type Size = string
export const ONE_SIZE = 'One Size'

export interface ColorOption {
  name: string
  hex: string
}

export type SizeGuideKind = 'clothing' | 'footwear' | 'none'

export interface ProductImage {
  /** Key of the optimised rendition set in /public/images/products. */
  key: string
  alt: string
}

export interface Product {
  id: string
  slug: string
  name: string
  category: CategorySlug
  /** Integer cents. */
  price: number
  /** Integer cents, present only when the product is discounted. */
  compareAtPrice?: number
  description: string
  details: string[]
  colors: ColorOption[]
  sizes: Size[]
  sizeGuide: SizeGuideKind
  /** Units available per size. */
  stock: Record<Size, number>
  images: ProductImage[]
  rating: number
  reviewCount: number
  featured: boolean
  isNew: boolean
  bestSeller: boolean
  /** ISO date the product was added to the catalogue. */
  createdAt: string
  unitsSold: number
  tags: string[]
}

export interface Review {
  id: string
  productId: string
  author: string
  rating: number
  title: string
  body: string
  date: string
  verified: boolean
}

export interface CategorySummary {
  slug: CategorySlug
  name: string
  description: string
  count: number
  imageKey: string
}

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'best-selling'
export type CollectionKey = 'new-arrivals' | 'best-sellers' | 'featured' | 'sale'
export type Availability = 'all' | 'in-stock'

export interface ProductFilters {
  categories: CategorySlug[]
  sizes: Size[]
  colors: string[]
  /** Whole dollars. */
  minPrice?: number
  maxPrice?: number
  availability: Availability
  collection?: CollectionKey
  query?: string
}

export interface ProductQuery extends ProductFilters {
  sort: SortKey
  page: number
  pageSize: number
}

export interface ProductPage {
  items: Product[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}
