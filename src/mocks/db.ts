import type { Order } from '@/features/orders/types'
import { readJson, writeJson } from '@/shared/lib/storage'
import { SEED_ORDERS } from './seed/orders'
import { SEED_PRODUCTS } from './seed/products'
import { buildReviews } from './seed/reviews'
import { SEED_USERS, type StoredUser } from './seed/users'
import type { Product, Review } from '@/features/catalog/types'

/**
 * In-browser "database" behind the mock API.
 * The catalogue is static seed data; users, orders and newsletter subscribers
 * are persisted to localStorage so they survive refreshes (and are per-browser).
 */
const KEYS = {
  orders: 'veloura:db:orders',
  users: 'veloura:db:users',
  subscribers: 'veloura:db:subscribers',
} as const

export function getProducts(): Product[] {
  return SEED_PRODUCTS
}

export function getProductBySlug(slug: string): Product | undefined {
  return SEED_PRODUCTS.find((product) => product.slug === slug)
}

export function getProductById(id: string): Product | undefined {
  return SEED_PRODUCTS.find((product) => product.id === id)
}

export function getReviews(product: Product): Review[] {
  const index = SEED_PRODUCTS.findIndex((p) => p.id === product.id)
  return buildReviews(product.id, product.category, index)
}

export function getOrders(): Order[] {
  const stored = readJson<Order[] | null>(KEYS.orders, null)
  if (stored) return stored
  writeJson(KEYS.orders, SEED_ORDERS)
  return SEED_ORDERS
}

export function saveOrder(order: Order): void {
  writeJson(KEYS.orders, [order, ...getOrders()])
}

export function getUsers(): StoredUser[] {
  const stored = readJson<StoredUser[] | null>(KEYS.users, null)
  if (stored) return stored
  writeJson(KEYS.users, SEED_USERS)
  return SEED_USERS
}

export function saveUsers(users: StoredUser[]): void {
  writeJson(KEYS.users, users)
}

export function getSubscribers(): string[] {
  return readJson<string[]>(KEYS.subscribers, [])
}

export function addSubscriber(email: string): boolean {
  const subscribers = getSubscribers()
  if (subscribers.includes(email)) return false
  writeJson(KEYS.subscribers, [...subscribers, email])
  return true
}
