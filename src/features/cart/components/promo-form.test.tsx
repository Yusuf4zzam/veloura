import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeCartItem } from '@/test/fixtures'
import { useCartStore } from '../store'
import { PromoForm } from './promo-form'

describe('PromoForm', () => {
  beforeEach(() => {
    useCartStore.setState({ lines: [], promoCode: null })
    useCartStore.getState().add(makeCartItem({ unitPrice: 20_000 }), 1)
  })

  it('applies a valid code and offers to remove it', async () => {
    render(<PromoForm />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Promo code' }), 'welcome10')
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }))

    expect(useCartStore.getState().promoCode).toBe('WELCOME10')
    expect(screen.getByText('applied', { exact: false })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Remove promo code WELCOME10' }))
    expect(useCartStore.getState().promoCode).toBeNull()
  })

  it('shows an error message for an unknown code and clears it when typing again', async () => {
    render(<PromoForm />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Promo code' }), 'BOGUS')
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(await screen.findByText(/isn’t valid/i)).toBeInTheDocument()
    expect(useCartStore.getState().promoCode).toBeNull()

    await userEvent.type(screen.getByRole('textbox', { name: 'Promo code' }), 'X')
    expect(screen.queryByText(/isn’t valid/i)).not.toBeInTheDocument()
  })

  it('explains a minimum-spend failure', async () => {
    useCartStore.setState({ lines: [] })
    useCartStore.getState().add(makeCartItem({ unitPrice: 5_000 }), 1)
    render(<PromoForm />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Promo code' }), 'VELOURA15')
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(await screen.findByText(/Add \$100\.00 more/)).toBeInTheDocument()
  })
})
