import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface WishlistItem {
  productId: string
  slug: string
  addedAt: string
}

interface WishlistState {
  items: WishlistItem[]
  has: (productId: string) => boolean
  add: (item: Omit<WishlistItem, 'addedAt'>) => void
  remove: (productId: string) => void
  /** Returns true when the product is in the wishlist after the toggle. */
  toggle: (item: Omit<WishlistItem, 'addedAt'>) => boolean
}

export const WISHLIST_STORAGE_KEY = 'veloura:wishlist:v1'

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      has: (productId) => get().items.some((item) => item.productId === productId),
      add: (item) =>
        set((state) =>
          state.items.some((existing) => existing.productId === item.productId)
            ? state
            : { items: [{ ...item, addedAt: new Date().toISOString() }, ...state.items] },
        ),
      remove: (productId) => set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),
      toggle: (item) => {
        if (get().has(item.productId)) {
          get().remove(item.productId)
          return false
        }
        get().add(item)
        return true
      },
    }),
    { name: WISHLIST_STORAGE_KEY, version: 1, storage: createJSONStorage(() => localStorage), partialize: (state) => ({ items: state.items }) },
  ),
)
