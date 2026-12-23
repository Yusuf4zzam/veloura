import type { DeliveryMethodId } from '@/features/cart/types'
import { computeTotals, makeLineId } from '@/features/cart/domain'
import type { Order, OrderItem, OrderStatus } from '@/features/orders/types'
import { DEMO_EMAIL } from '@/features/account/demo-credentials'
import { SEED_PRODUCTS } from './products'

interface SeedLine {
  slug: string
  size: string
  color: string
  quantity: number
}

const ADDRESS = {
  firstName: 'Amelia',
  lastName: 'Hart',
  address1: '48 Mercer Street',
  address2: 'Apt 5B',
  city: 'New York',
  region: 'NY',
  postcode: '10013',
  country: 'United States',
  phone: '+1 212 555 0142',
}

function toItem(line: SeedLine): OrderItem {
  const product = SEED_PRODUCTS.find((p) => p.slug === line.slug)
  if (!product) throw new Error(`Seed order references unknown product "${line.slug}"`)
  const image = product.images[0]
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    imageKey: image?.key ?? product.slug,
    imageAlt: image?.alt ?? product.name,
    size: line.size,
    color: line.color,
    quantity: line.quantity,
    unitPrice: product.price,
  }
}

function seedOrder(
  index: number,
  number: string,
  createdAt: string,
  status: OrderStatus,
  lines: SeedLine[],
  deliveryMethod: DeliveryMethodId,
  paymentMethod: 'cod' | 'card',
  promoCode?: string,
): Order {
  const items = lines.map(toItem)
  const cartLines = items.map((item) => ({
    id: makeLineId(item.productId, item.size, item.color),
    productId: item.productId,
    slug: item.slug,
    name: item.name,
    unitPrice: item.unitPrice,
    imageKey: item.imageKey,
    imageAlt: item.imageAlt,
    size: item.size,
    color: item.color,
    quantity: item.quantity,
    maxQuantity: 10,
  }))
  const totals = computeTotals(cartLines, { deliveryMethod, promoCode, now: new Date(createdAt) })
  return {
    id: `ord-seed-${index}`,
    number,
    createdAt,
    status,
    customerEmail: DEMO_EMAIL,
    shipping: ADDRESS,
    deliveryMethod,
    payment: { method: paymentMethod, label: paymentMethod === 'card' ? 'Visa ending 4242' : 'Cash on Delivery' },
    items,
    subtotal: totals.subtotal,
    discount: totals.discount,
    ...(totals.promo ? { promoCode: totals.promo.code } : {}),
    shippingCost: totals.shipping,
    total: totals.total,
  }
}

export const SEED_ORDERS: Order[] = [
  seedOrder(1, 'VL-2026-10482', '2026-12-09T14:20:00Z', 'processing', [
    { slug: 'camel-overcoat', size: 'M', color: 'Camel', quantity: 1 },
    { slug: 'ivory-turtleneck', size: 'M', color: 'Ivory', quantity: 1 },
  ], 'express', 'card'),
  seedOrder(2, 'VL-2026-10317', '2026-11-18T09:45:00Z', 'shipped', [
    { slug: 'tan-leather-tote', size: 'One Size', color: 'Tan', quantity: 1 },
    { slug: 'gold-aviator', size: 'One Size', color: 'Gold', quantity: 1 },
  ], 'standard', 'card', 'WELCOME10'),
  seedOrder(3, 'VL-2026-09874', '2026-10-02T16:05:00Z', 'delivered', [
    { slug: 'cocoa-merino-crewneck', size: 'S', color: 'Cocoa', quantity: 1 },
    { slug: 'sand-wide-leg-trouser', size: 'S', color: 'Sand', quantity: 2 },
  ], 'standard', 'cod'),
  seedOrder(4, 'VL-2026-09120', '2026-08-21T11:30:00Z', 'delivered', [
    { slug: 'ochre-linen-dress', size: 'S', color: 'Ochre', quantity: 1 },
  ], 'next-day', 'card', 'FREESHIP'),
]
