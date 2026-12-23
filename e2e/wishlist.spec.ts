import { expect, pickOption, test, TRENCH } from './support'

test.describe('wishlist', () => {
  test('saves from a product page, shows in the page and nav count, and persists', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await page.getByRole('button', { name: 'Add to wishlist' }).click()
    await expect(page.getByRole('button', { name: 'Saved to wishlist' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('link', { name: 'Wishlist, 1 item' })).toBeVisible()

    await page.reload()
    await page.getByRole('link', { name: /^Wishlist/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: /wishlist/i })).toContainText('1 item')
    await expect(page.getByRole('link', { name: TRENCH.name }).first()).toBeVisible()
  })

  test('saves from a product card and removes again', async ({ page }) => {
    await page.goto('/shop')
    await page.getByRole('button', { name: /^Add Classic Belted Trench to wishlist$/ }).click()
    await expect(page.getByRole('button', { name: /^Remove Classic Belted Trench from wishlist$/ })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: /^Remove Classic Belted Trench from wishlist$/ }).click()
    await expect(page.getByRole('link', { name: 'Wishlist', exact: true })).toBeVisible()
  })

  test('moving an item to the bag needs a size, then updates both lists', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await page.getByRole('button', { name: 'Add to wishlist' }).click()
    await page.goto('/wishlist')

    await page.getByRole('button', { name: 'Move to bag' }).click()
    await expect(page.getByRole('alert')).toHaveText('Please select a size.')

    await pickOption(page, `Size for ${TRENCH.name}`, 'M')
    await page.getByRole('button', { name: 'Move to bag' }).click()
    await expect(page.getByRole('heading', { name: /wishlist is empty|nothing saved/i })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Open shopping bag, 1 item' })).toBeVisible()
  })

  test('an empty wishlist invites the visitor to browse', async ({ page }) => {
    await page.goto('/wishlist')
    await page.getByRole('link', { name: 'Discover the collection' }).click()
    await expect(page).toHaveURL(/\/shop/)
  })
})
