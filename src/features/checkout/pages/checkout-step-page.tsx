import { Navigate, useParams } from 'react-router'
import { ContactStep } from '../components/contact-step'
import { DeliveryStep } from '../components/delivery-step'
import { PaymentStep } from '../components/payment-step'
import { ReviewStep } from '../components/review-step'
import { ShippingStep } from '../components/shipping-step'
import { canOpenStep, CHECKOUT_STEPS, furthestAllowedStep, STEP_LABELS, useCheckoutStore } from '../store'
import { useSeo } from '@/shared/hooks/use-seo'

const STEP_COMPONENTS = {
  contact: ContactStep,
  shipping: ShippingStep,
  delivery: DeliveryStep,
  payment: PaymentStep,
  review: ReviewStep,
}

export function CheckoutStepPage() {
  const { step } = useParams()
  const draft = useCheckoutStore()
  const current = CHECKOUT_STEPS.find((s) => s === step)
  useSeo({ title: `Checkout: ${current ? STEP_LABELS[current] : 'Contact'}`, noindex: true })

  if (!current) return <Navigate to="/checkout/contact" replace />
  // Customers cannot skip ahead: bounce to the first step that still needs data.
  if (!canOpenStep(current, draft)) return <Navigate to={`/checkout/${furthestAllowedStep(draft)}`} replace />

  const Step = STEP_COMPONENTS[current]
  return <Step />
}
