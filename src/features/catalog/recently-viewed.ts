import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const LIMIT = 8

interface RecentlyViewedState {
  slugs: string[]
  record: (slug: string) => void
}

export const useRecentlyViewed = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      slugs: [],
      record: (slug) => set((state) => ({ slugs: [slug, ...state.slugs.filter((s) => s !== slug)].slice(0, LIMIT) })),
    }),
    { name: 'veloura:recently-viewed:v1', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)
