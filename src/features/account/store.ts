import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Session, User } from './types'

interface AuthState {
  session: Session | null
  signIn: (session: Session) => void
  signOut: () => void
  updateUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      signIn: (session) => set({ session }),
      signOut: () => set({ session: null }),
      updateUser: (user) => set((state) => (state.session ? { session: { ...state.session, user } } : state)),
    }),
    { name: 'veloura:session:v1', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)
