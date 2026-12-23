import type { NewCartLine } from '@/features/cart/domain'
import type { Product } from '@/features/catalog/types'

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p-1',
    slug: 'test-coat',
    name: 'Test Coat',
    category: 'outerwear',
    price: 20_000,
    description: 'A wool coat for testing.',
    details: [],
    colors: [{ name: 'Black', hex: '#111111' }],
    sizes: ['S', 'M', 'L'],
    sizeGuide: 'clothing',
    stock: { S: 3, M: 5, L: 0 },
    images: [{ key: 'test-coat', alt: 'Test coat' }],
    rating: 4.5,
    reviewCount: 10,
    featured: false,
    isNew: false,
    bestSeller: false,
    createdAt: '2026-01-01',
    unitsSold: 0,
    tags: [],
    ...overrides,
  }
}

export function makeCartItem(overrides: Partial<NewCartLine> = {}): NewCartLine {
  return {
    productId: 'p-1',
    slug: 'test-coat',
    name: 'Test Coat',
    unitPrice: 20_000,
    imageKey: 'test-coat',
    imageAlt: 'Test coat',
    size: 'M',
    color: 'Black',
    maxQuantity: 5,
    ...overrides,
  }
}
