import type { DeliveryMethodId } from '@/features/cart/types'

export interface ShippingAddress {
  firstName: string
  lastName: string
  address1: string
  address2?: string
  city: string
  region: string
  postcode: string
  country: string
  phone?: string
}

export type PaymentMethod = 'cod' | 'card'
export type OrderStatus = 'processing' | 'shipped' | 'delivered'

export interface OrderItem {
  productId: string
  slug: string
  name: string
  imageKey: string
  imageAlt: string
  size: string
  color: string
  quantity: number
  /** Integer cents. */
  unitPrice: number
}

export interface Order {
  id: string
  number: string
  createdAt: string
  status: OrderStatus
  customerEmail: string
  shipping: ShippingAddress
  deliveryMethod: DeliveryMethodId
  payment: { method: PaymentMethod; label: string }
  items: OrderItem[]
  subtotal: number
  discount: number
  promoCode?: string
  shippingCost: number
  total: number
}

export interface CreateOrderInput {
  contactEmail: string
  newsletterOptIn: boolean
  shipping: ShippingAddress
  deliveryMethod: DeliveryMethodId
  payment: { method: PaymentMethod; cardBrand?: string; cardLast4?: string }
  items: { productId: string; size: string; color: string; quantity: number }[]
  promoCode?: string
}
