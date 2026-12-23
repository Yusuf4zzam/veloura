import { beforeEach, describe, expect, it } from 'vitest'
import { canOpenStep, completedSteps, furthestAllowedStep, useCheckoutStore, type CheckoutDraft } from './store'

const contact = { email: 'amelia@example.test', newsletter: false }
const shipping = {
  firstName: 'Amelia',
  lastName: 'Hart',
  address1: '14 Linden Row',
  city: 'Portland',
  region: 'Oregon',
  postcode: '97205',
  country: 'United States',
}
const cod = { method: 'cod' as const, cardName: '', cardNumber: '', expiry: '', cvc: '' }

const empty: CheckoutDraft = { contact: null, shipping: null, delivery: { method: 'standard' }, payment: null }

describe('checkout step guards', () => {
  it('starts at the contact step', () => {
    expect(furthestAllowedStep(empty)).toBe('contact')
    expect(canOpenStep('shipping', empty)).toBe(false)
  })

  it('unlocks the next step as each one is completed', () => {
    expect(furthestAllowedStep({ ...empty, contact })).toBe('shipping')
    expect(furthestAllowedStep({ ...empty, contact, shipping })).toBe('payment')
  })

  it('opens review only when every step is valid', () => {
    const full: CheckoutDraft = { ...empty, contact, shipping, payment: cod }
    expect(completedSteps(full).review).toBe(true)
    expect(canOpenStep('review', full)).toBe(true)
    expect(canOpenStep('review', { ...full, payment: null })).toBe(false)
  })

  it('allows going back to earlier steps', () => {
    const draft: CheckoutDraft = { ...empty, contact, shipping }
    expect(canOpenStep('contact', draft)).toBe(true)
    expect(canOpenStep('delivery', draft)).toBe(true)
  })
})

describe('checkout store', () => {
  beforeEach(() => {
    useCheckoutStore.getState().reset()
    window.sessionStorage.clear()
  })

  it('keeps entered data between steps', () => {
    const { setContact, setShipping } = useCheckoutStore.getState()
    setContact(contact)
    setShipping(shipping)
    expect(useCheckoutStore.getState()).toMatchObject({ contact, shipping })
  })

  it('never writes card details to storage', () => {
    useCheckoutStore.getState().setPayment({
      method: 'card',
      cardName: 'Amelia Hart',
      cardNumber: '4242 4242 4242 4242',
      expiry: '12/39',
      cvc: '123',
    })
    const raw = window.sessionStorage.getItem('veloura:checkout:v1') ?? ''
    expect(raw).not.toContain('4242')
    expect(raw).not.toContain('Amelia Hart')
    expect(raw).not.toContain('"cvc":"123"')
    expect(raw).toContain('"method":"card"')
  })

  it('reset clears the draft', () => {
    useCheckoutStore.getState().setContact(contact)
    useCheckoutStore.getState().reset()
    expect(useCheckoutStore.getState().contact).toBeNull()
  })
})
