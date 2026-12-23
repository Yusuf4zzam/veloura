import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { DeliveryValues, PaymentValues, ShippingValues, ContactValues } from './schemas'
import { contactSchema, deliverySchema, paymentSchema, shippingSchema } from './schemas'

export const CHECKOUT_STEPS = ['contact', 'shipping', 'delivery', 'payment', 'review'] as const
export type CheckoutStep = (typeof CHECKOUT_STEPS)[number]

export const STEP_LABELS: Record<CheckoutStep, string> = {
  contact: 'Contact',
  shipping: 'Shipping',
  delivery: 'Delivery',
  payment: 'Payment',
  review: 'Review',
}

export interface CheckoutDraft {
  contact: ContactValues | null
  shipping: ShippingValues | null
  delivery: DeliveryValues
  payment: PaymentValues | null
}

export const EMPTY_PAYMENT: PaymentValues = { method: 'cod', cardName: '', cardNumber: '', expiry: '', cvc: '' }

/** Which steps hold valid data right now. Used to guard direct navigation to later steps. */
export function completedSteps(draft: CheckoutDraft): Record<CheckoutStep, boolean> {
  const contact = contactSchema.safeParse(draft.contact).success
  const shipping = shippingSchema.safeParse(draft.shipping).success
  const delivery = deliverySchema.safeParse(draft.delivery).success
  const payment = paymentSchema.safeParse(draft.payment).success
  return { contact, shipping, delivery, payment, review: contact && shipping && delivery && payment }
}

/** The furthest step the customer is allowed to open: the first step whose predecessors are all complete. */
export function furthestAllowedStep(draft: CheckoutDraft): CheckoutStep {
  const done = completedSteps(draft)
  for (const step of CHECKOUT_STEPS) {
    if (!done[step]) return step
  }
  return 'review'
}

export function canOpenStep(step: CheckoutStep, draft: CheckoutDraft): boolean {
  return CHECKOUT_STEPS.indexOf(step) <= CHECKOUT_STEPS.indexOf(furthestAllowedStep(draft))
}

interface CheckoutState extends CheckoutDraft {
  /** True while an order is being finalised, so the checkout layout does not redirect on the emptied bag. */
  completing: boolean
  setCompleting: (value: boolean) => void
  setContact: (values: ContactValues) => void
  setShipping: (values: ShippingValues) => void
  setDelivery: (values: DeliveryValues) => void
  setPayment: (values: PaymentValues) => void
  reset: () => void
}

const initial: CheckoutDraft = { contact: null, shipping: null, delivery: { method: 'standard' }, payment: null }

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      ...initial,
      completing: false,
      setCompleting: (completing) => set({ completing }),
      setContact: (contact) => set({ contact }),
      setShipping: (shipping) => set({ shipping }),
      setDelivery: (delivery) => set({ delivery }),
      setPayment: (payment) => set({ payment }),
      reset: () => set({ ...initial, completing: false }),
    }),
    {
      name: 'veloura:checkout:v1',
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      // Card details are kept in memory only and never written to storage, not even demo ones.
      partialize: (state) => ({
        contact: state.contact,
        shipping: state.shipping,
        delivery: state.delivery,
        payment: state.payment ? { ...EMPTY_PAYMENT, method: state.payment.method } : null,
      }),
    },
  ),
)
