import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithRouter } from '@/test/render'
import { WishlistButton } from './components'
import { useWishlistStore } from './store'

const product = { id: 'p-1', slug: 'classic-belted-trench', name: 'Classic Belted Trench' }

describe('WishlistButton', () => {
  beforeEach(() => useWishlistStore.setState({ items: [] }))

  it('toggles the product and keeps its accessible state in sync', async () => {
    renderWithRouter(<WishlistButton product={product} />)
    const add = screen.getByRole('button', { name: 'Add Classic Belted Trench to wishlist' })
    expect(add).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(add)
    const remove = screen.getByRole('button', { name: 'Remove Classic Belted Trench from wishlist' })
    expect(remove).toHaveAttribute('aria-pressed', 'true')
    expect(useWishlistStore.getState().items.map((i) => i.productId)).toEqual(['p-1'])

    await userEvent.click(remove)
    expect(useWishlistStore.getState().items).toEqual([])
  })

  it('shows a text label in the full variant', async () => {
    renderWithRouter(<WishlistButton product={product} variant="full" />)
    await userEvent.click(screen.getByRole('button', { name: 'Add to wishlist' }))
    expect(screen.getByRole('button', { name: 'Saved to wishlist' })).toBeInTheDocument()
  })
})
