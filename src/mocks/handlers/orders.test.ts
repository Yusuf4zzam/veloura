import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { computeTotals } from '@/features/cart/domain'
import type { Order } from '@/features/orders/types'
import { setMockConfig } from '../config'
import { getOrders } from '../db'
import { SEED_PRODUCTS } from '../seed/products'
import { handlers } from './index'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterAll(() => server.close())
beforeEach(() => setMockConfig({ speed: 'instant', failRequests: false }))
afterEach(() => server.resetHandlers())

const url = (path: string) => new URL(path, window.location.href).toString()

const inStock = SEED_PRODUCTS.find((p) => Object.values(p.stock).some((n) => n >= 2))
if (!inStock) throw new Error('seed has no in-stock product')
const size = Object.entries(inStock.stock).find(([, n]) => n >= 2)?.[0] ?? ''
const colour = inStock.colors[0]?.name ?? ''

const basePayload = {
  contactEmail: 'Amelia@Example.test',
  newsletterOptIn: true,
  shipping: { firstName: 'Amelia', lastName: 'Hart', address1: '14 Linden Row', city: 'Portland', region: 'Oregon', postcode: '97205', country: 'United States' },
  deliveryMethod: 'express',
  payment: { method: 'card', cardBrand: 'Visa', cardLast4: '4242' },
  items: [{ productId: inStock.id, size, color: colour, quantity: 2 }],
  promoCode: 'WELCOME10',
}

function post(body: unknown): Promise<Response> {
  return fetch(url('/api/orders'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
}

describe('POST /api/orders', () => {
  it('creates an order with a unique number and server-calculated totals', async () => {
    const response = await post(basePayload)
    expect(response.status).toBe(200)
    const order = (await response.json()) as Order

    expect(order.number).toMatch(/^VL-\d{4}-\d{5}$/)
    expect(order.customerEmail).toBe('amelia@example.test')
    expect(order.payment.label).toBe('Visa ending 4242')

    const expected = computeTotals(
      [{ id: 'x', productId: inStock.id, slug: inStock.slug, name: inStock.name, unitPrice: inStock.price, imageKey: '', imageAlt: '', size, color: colour, quantity: 2, maxQuantity: 2 }],
      { deliveryMethod: 'express', promoCode: 'WELCOME10' },
    )
    expect(order.total).toBe(expected.total)
    expect(order.discount).toBe(expected.discount)
    expect(order.promoCode).toBe('WELCOME10')
  })

  it('saves the order so it can be fetched and listed afterwards', async () => {
    const order = (await (await post(basePayload)).json()) as Order
    expect(getOrders().some((o) => o.id === order.id)).toBe(true)

    const fetched = await fetch(url(`/api/orders/${order.id}`))
    expect(((await fetched.json()) as { order: Order }).order.number).toBe(order.number)
  })

  it('generates a different number for every order', async () => {
    const first = (await (await post(basePayload)).json()) as Order
    const second = (await (await post(basePayload)).json()) as Order
    expect(second.number).not.toBe(first.number)
    expect(second.id).not.toBe(first.id)
  })

  it('ignores any price sent by the client', async () => {
    const tampered = { ...basePayload, items: [{ ...basePayload.items[0], unitPrice: 1 }], total: 1 }
    const order = (await (await post(tampered)).json()) as Order
    expect(order.items[0]?.unitPrice).toBe(inStock.price)
    expect(order.total).toBeGreaterThan(1_000)
  })

  it('rejects an invalid payload with 422', async () => {
    expect((await post({ ...basePayload, items: [] })).status).toBe(422)
    expect((await post({ ...basePayload, contactEmail: 'nope' })).status).toBe(422)
  })

  it('rejects quantities above the available stock with 409', async () => {
    const response = await post({ ...basePayload, items: [{ productId: inStock.id, size, color: colour, quantity: 10 }] })
    expect(response.status).toBe(409)
  })

  it('declines the demo decline card with 402', async () => {
    const response = await post({ ...basePayload, payment: { method: 'card', cardBrand: 'Visa', cardLast4: '0002' } })
    expect(response.status).toBe(402)
  })

  it('simulates an outage when failures are switched on', async () => {
    setMockConfig({ failRequests: true })
    expect((await post(basePayload)).status).toBe(500)
  })
})
