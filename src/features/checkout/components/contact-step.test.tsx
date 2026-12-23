import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithRouter } from '@/test/render'
import { useCheckoutStore } from '../store'
import { ContactStep } from './contact-step'

describe('ContactStep', () => {
  beforeEach(() => useCheckoutStore.getState().reset())

  it('blocks progress and shows an error for an invalid email', async () => {
    const { router } = renderWithRouter(<ContactStep />, { route: '/checkout/contact' })
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: /continue to shipping/i }))

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(useCheckoutStore.getState().contact).toBeNull()
    expect(router.state.location.pathname).toBe('/checkout/contact')
  })

  it('stores the contact details and moves on to shipping', async () => {
    const { router } = renderWithRouter(<ContactStep />, { route: '/checkout/contact' })
    await userEvent.type(screen.getByLabelText('Email'), 'amelia@example.test')
    await userEvent.click(screen.getByRole('checkbox', { name: /email me news/i }))
    await userEvent.click(screen.getByRole('button', { name: /continue to shipping/i }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/checkout/shipping'))
    expect(useCheckoutStore.getState().contact).toEqual({ email: 'amelia@example.test', newsletter: true })
  })

  it('pre-fills the form from saved checkout data', () => {
    useCheckoutStore.getState().setContact({ email: 'saved@example.test', newsletter: false })
    renderWithRouter(<ContactStep />, { route: '/checkout/contact' })
    expect(screen.getByLabelText('Email')).toHaveValue('saved@example.test')
  })
})
