import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { addToLines, removeLine, setLineQuantity, validatePromo, subtotalOf, type NewCartLine, type PromoResult } from './domain'
import type { CartLine } from './types'

interface CartState {
  lines: CartLine[]
  promoCode: string | null
  drawerOpen: boolean
  add: (item: NewCartLine, quantity: number) => void
  remove: (id: string) => void
  setQuantity: (id: string, quantity: number) => void
  clear: () => void
  applyPromo: (code: string) => PromoResult
  removePromo: () => void
  openDrawer: () => void
  closeDrawer: () => void
}

export const CART_STORAGE_KEY = 'veloura:cart:v1'

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      promoCode: null,
      drawerOpen: false,
      add: (item, quantity) => set((state) => ({ lines: addToLines(state.lines, item, quantity) })),
      remove: (id) => set((state) => ({ lines: removeLine(state.lines, id) })),
      setQuantity: (id, quantity) => set((state) => ({ lines: setLineQuantity(state.lines, id, quantity) })),
      clear: () => set({ lines: [], promoCode: null }),
      applyPromo: (code) => {
        const result = validatePromo(code, subtotalOf(get().lines))
        if (result.ok) set({ promoCode: result.promo.code })
        return result
      },
      removePromo: () => set({ promoCode: null }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines, promoCode: state.promoCode }),
    },
  ),
)
