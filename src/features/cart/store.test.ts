import { beforeEach, describe, expect, it } from 'vitest'
import { makeCartItem } from '@/test/fixtures'
import { CART_STORAGE_KEY, useCartStore } from './store'

function persisted(): { lines: { id: string; quantity: number }[]; promoCode: string | null } {
  const raw = window.localStorage.getItem(CART_STORAGE_KEY)
  if (!raw) throw new Error('cart was not persisted')
  return (JSON.parse(raw) as { state: { lines: { id: string; quantity: number }[]; promoCode: string | null } }).state
}

describe('cart store', () => {
  beforeEach(() => {
    useCartStore.setState({ lines: [], promoCode: null, drawerOpen: false })
    window.localStorage.clear()
  })

  it('adds, updates and removes lines', () => {
    const { add, setQuantity, remove } = useCartStore.getState()
    add(makeCartItem(), 1)
    setQuantity('p-1:M:Black', 3)
    expect(useCartStore.getState().lines[0]?.quantity).toBe(3)
    remove('p-1:M:Black')
    expect(useCartStore.getState().lines).toEqual([])
  })

  it('persists lines and the applied promo to localStorage', () => {
    const { add, applyPromo } = useCartStore.getState()
    add(makeCartItem(), 2)
    expect(applyPromo('WELCOME10').ok).toBe(true)
    expect(persisted()).toMatchObject({ lines: [{ id: 'p-1:M:Black', quantity: 2 }], promoCode: 'WELCOME10' })
  })

  it('does not persist UI state such as the open drawer', () => {
    useCartStore.getState().add(makeCartItem(), 1)
    useCartStore.getState().openDrawer()
    expect(JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? '{}')).not.toHaveProperty('state.drawerOpen')
  })

  it('restores the cart from storage on rehydrate', async () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { lines: [{ ...makeCartItem(), id: 'p-1:M:Black', quantity: 4 }], promoCode: null }, version: 1 }),
    )
    await useCartStore.persist.rehydrate()
    expect(useCartStore.getState().lines[0]?.quantity).toBe(4)
  })

  it('does not apply a promo the bag does not qualify for', () => {
    useCartStore.getState().add(makeCartItem({ unitPrice: 5_000 }), 1)
    const result = useCartStore.getState().applyPromo('VELOURA15')
    expect(result.ok).toBe(false)
    expect(useCartStore.getState().promoCode).toBeNull()
  })

  it('clearing the cart also removes the promo', () => {
    const { add, applyPromo, clear } = useCartStore.getState()
    add(makeCartItem(), 1)
    applyPromo('FREESHIP')
    clear()
    expect(useCartStore.getState()).toMatchObject({ lines: [], promoCode: null })
  })
})
