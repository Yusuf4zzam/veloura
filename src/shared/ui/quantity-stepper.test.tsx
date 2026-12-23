import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QuantityStepper } from './quantity-stepper'

describe('QuantityStepper', () => {
  it('calls onChange with the next value', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={2} max={5} onChange={onChange} label="Coat" />)
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity of Coat' }))
    await userEvent.click(screen.getByRole('button', { name: 'Decrease quantity of Coat' }))
    expect(onChange).toHaveBeenNthCalledWith(1, 3)
    expect(onChange).toHaveBeenNthCalledWith(2, 1)
  })

  it('disables decrease at the minimum and increase at the stock limit', () => {
    const { rerender } = render(<QuantityStepper value={1} max={3} onChange={() => {}} label="Coat" />)
    expect(screen.getByRole('button', { name: /decrease/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /increase/i })).toBeEnabled()
    rerender(<QuantityStepper value={3} max={3} onChange={() => {}} label="Coat" />)
    expect(screen.getByRole('button', { name: /increase/i })).toBeDisabled()
  })

  it('announces the current quantity', () => {
    render(<QuantityStepper value={4} max={5} onChange={() => {}} label="Coat" />)
    expect(screen.getByLabelText('Quantity of Coat')).toHaveTextContent('4')
  })
})
