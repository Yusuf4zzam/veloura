import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAuthStore } from './store'

/** Ends the session, drops cached orders and returns to the home page. Shared by the account page and the header menu. */
export function useSignOut(): () => void {
  const signOut = useAuthStore((state) => state.signOut)
  const navigate = useNavigate()
  const client = useQueryClient()
  return () => {
    signOut()
    client.removeQueries({ queryKey: ['orders'] })
    toast('You have been signed out')
    void navigate('/')
  }
}
