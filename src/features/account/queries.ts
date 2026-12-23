import { useMutation } from '@tanstack/react-query'
import { api } from '@/shared/lib/api'
import { useAuthStore } from './store'
import type { Session, User } from './types'

export function useSignIn() {
  const signIn = useAuthStore((state) => state.signIn)
  return useMutation({
    mutationFn: (values: { email: string; password: string }) => api<Session>('/auth/login', { method: 'POST', body: values }),
    onSuccess: signIn,
  })
}

export function useRegister() {
  const signIn = useAuthStore((state) => state.signIn)
  return useMutation({
    mutationFn: (values: { firstName: string; lastName: string; email: string; password: string }) =>
      api<Session>('/auth/register', { method: 'POST', body: values }),
    onSuccess: signIn,
  })
}

export function useUpdateProfile() {
  const updateUser = useAuthStore((state) => state.updateUser)
  return useMutation({
    mutationFn: (values: { firstName: string; lastName: string; phone?: string | undefined }) =>
      api<{ user: User }>('/me', { method: 'PATCH', body: values }),
    onSuccess: ({ user }) => updateUser(user),
  })
}
