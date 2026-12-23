import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { CheckboxField, RadioCard, SelectField, TextField } from './form'
import { RadioGroup } from './radio-group'
import { Switch } from './switch'

describe('TextField', () => {
  it('links the label, hint and error to the input and announces the error', () => {
    render(<TextField label="Email" hint="We’ll send your receipt here." error="Enter a valid email address" />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('We’ll send your receipt here. Enter a valid email address')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address')
  })

  it('shows no alert while the field is valid', () => {
    render(<TextField label="Email" />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-invalid')
  })
})

describe('SelectField', () => {
  const options = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
    { value: 'c', label: 'Gamma', disabled: true },
  ]

  function Harness({ onChange }: { onChange: (value: string) => void }) {
    const [value, setValue] = useState('a')
    return <SelectField label="Letter" value={value} options={options} onValueChange={(next) => { setValue(next); onChange(next) }} />
  }

  it('opens from the keyboard, selects an option and closes', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    const trigger = screen.getByRole('combobox', { name: 'Letter' })
    expect(trigger).toHaveTextContent('Alpha')

    trigger.focus()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('listbox')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Gamma' })).toHaveAttribute('aria-disabled', 'true')

    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(screen.getByRole('combobox', { name: 'Letter' })).toHaveTextContent('Beta')
  })
})

describe('CheckboxField', () => {
  it('toggles with the mouse on its label and with the space key', async () => {
    const onChange = vi.fn()
    function Harness() {
      const [checked, setChecked] = useState(false)
      return <CheckboxField label="In stock only" checked={checked} onCheckedChange={(value) => { setChecked(value === true); onChange(value) }} />
    }
    render(<Harness />)
    const box = screen.getByRole('checkbox', { name: 'In stock only' })
    expect(box).not.toBeChecked()
    await userEvent.click(screen.getByText('In stock only'))
    expect(box).toBeChecked()
    box.focus()
    await userEvent.keyboard(' ')
    expect(box).not.toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(2)
  })
})

describe('RadioCard', () => {
  it('selects the card that is clicked and leaves the other unchecked', async () => {
    function Harness() {
      const [value, setValue] = useState('standard')
      return (
        <RadioGroup aria-label="Delivery" value={value} onValueChange={setValue}>
          <RadioCard value="standard" title="Standard" />
          <RadioCard value="express" title="Express" />
        </RadioGroup>
      )
    }
    render(<Harness />)
    expect(screen.getByRole('radio', { name: 'Standard' })).toBeChecked()
    await userEvent.click(screen.getByText('Express'))
    expect(screen.getByRole('radio', { name: 'Express' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Standard' })).not.toBeChecked()
  })
})

describe('Switch', () => {
  it('reports its state to assistive technology and flips on click', async () => {
    render(<Switch aria-label="Simulate failures" />)
    const toggle = screen.getByRole('switch', { name: 'Simulate failures' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')
  })
})
