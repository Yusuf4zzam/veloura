import { beforeEach, describe, expect, it } from 'vitest'
import { useWishlistStore, WISHLIST_STORAGE_KEY } from './store'

const trench = { productId: 'p-1', slug: 'classic-belted-trench' }
const tote = { productId: 'p-2', slug: 'tan-leather-tote' }

describe('wishlist store', () => {
  beforeEach(() => {
    useWishlistStore.setState({ items: [] })
    window.localStorage.clear()
  })

  it('toggles a product on and off and reports the new state', () => {
    const { toggle, has } = useWishlistStore.getState()
    expect(toggle(trench)).toBe(true)
    expect(has('p-1')).toBe(true)
    expect(toggle(trench)).toBe(false)
    expect(has('p-1')).toBe(false)
  })

  it('never stores the same product twice and keeps the newest first', () => {
    const { add } = useWishlistStore.getState()
    add(trench)
    add(trench)
    add(tote)
    expect(useWishlistStore.getState().items.map((i) => i.productId)).toEqual(['p-2', 'p-1'])
  })

  it('persists to localStorage and restores on rehydrate', async () => {
    useWishlistStore.getState().add(trench)
    const stored = JSON.parse(window.localStorage.getItem(WISHLIST_STORAGE_KEY) ?? '{}') as { state: { items: { productId: string }[] } }
    expect(stored.state.items[0]?.productId).toBe('p-1')

    // Simulate a fresh page load: in-memory state is gone, only storage remains.
    const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY) ?? ''
    useWishlistStore.setState({ items: [] })
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, saved)
    await useWishlistStore.persist.rehydrate()
    expect(useWishlistStore.getState().items.map((i) => i.productId)).toEqual(['p-1'])
  })
})
