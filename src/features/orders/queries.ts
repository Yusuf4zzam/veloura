import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/lib/api'
import type { CreateOrderInput, Order } from './types'

export const orderKeys = {
  all: ['orders'] as const,
  list: ['orders', 'list'] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
}

export function useOrders(enabled = true) {
  return useQuery({
    queryKey: orderKeys.list,
    queryFn: ({ signal }) => api<{ items: Order[] }>('/orders', { signal }),
    enabled,
  })
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: ({ signal }) => api<{ order: Order }>(`/orders/${encodeURIComponent(id)}`, { signal }),
  })
}

export function useCreateOrder() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateOrderInput) => api<Order>('/orders', { method: 'POST', body: input }),
    onSuccess: (order) => {
      client.setQueryData(orderKeys.detail(order.id), { order })
      void client.invalidateQueries({ queryKey: orderKeys.list })
    },
  })
}
