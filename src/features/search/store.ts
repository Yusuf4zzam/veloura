import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

const LIMIT = 6

export const SUGGESTED_SEARCHES = ['Trench coat', 'Linen', 'Leather bag', 'Cardigan', 'Sunglasses', 'Ankle boots']

interface RecentSearchesState {
  queries: string[]
  record: (query: string) => void
  remove: (query: string) => void
  clear: () => void
}

export const useRecentSearches = create<RecentSearchesState>()(
  persist(
    (set) => ({
      queries: [],
      record: (query) => {
        const trimmed = query.trim()
        if (trimmed.length < 2) return
        set((state) => ({
          queries: [trimmed, ...state.queries.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, LIMIT),
        }))
      },
      remove: (query) => set((state) => ({ queries: state.queries.filter((q) => q !== query) })),
      clear: () => set({ queries: [] }),
    }),
    { name: 'veloura:recent-searches:v1', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)
