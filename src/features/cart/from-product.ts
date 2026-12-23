import { stockFor } from '@/features/catalog/domain'
import type { Product } from '@/features/catalog/types'
import type { NewCartLine } from './domain'

/** Snapshot of a product variant for the cart. Quantity is capped by the stock of the chosen size. */
export function toCartItem(product: Product, size: string, color: string): NewCartLine {
  const image = product.images[0]
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    unitPrice: product.price,
    ...(product.compareAtPrice ? { compareAtPrice: product.compareAtPrice } : {}),
    imageKey: image?.key ?? product.slug,
    imageAlt: image?.alt ?? product.name,
    size,
    color,
    maxQuantity: stockFor(product, size),
  }
}
