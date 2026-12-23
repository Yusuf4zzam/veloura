import { addTrenchToBag, choose, expect, test, TRENCH } from './support'

test.describe('bag', () => {
  test('drawer shows the line, updates quantity and subtotal, and removes the line', async ({ page }) => {
    await addTrenchToBag(page)
    await page.getByRole('button', { name: 'Open shopping bag' }).click()
    const drawer = page.getByRole('dialog', { name: /your bag/i })

    await expect(drawer.getByText('Size M · Stone')).toBeVisible()
    await expect(drawer.getByText('Subtotal').locator('..')).toContainText('$398.00')

    await drawer.getByRole('button', { name: /increase quantity/i }).click()
    await expect(drawer.getByLabel(/^Quantity of/)).toHaveText('2')
    await expect(drawer.getByText('Subtotal').locator('..')).toContainText('$796.00')
    await expect(page.getByRole('dialog', { name: 'Your bag (2)' })).toBeVisible()

    await drawer.getByRole('button', { name: /remove classic belted trench/i }).click()
    await expect(drawer.getByText('Your bag is empty')).toBeVisible()
  })

  test('the same variant merges while a different size becomes its own line', async ({ page }) => {
    await addTrenchToBag(page, 'M')
    await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
    await choose(page, 'S', true)
    await page.getByRole('button', { name: 'Add to bag', exact: true }).click()

    await page.goto('/cart')
    const lines = page.getByRole('region', { name: 'Items in your bag' }).getByRole('listitem')
    await expect(lines).toHaveCount(2)
    await expect(lines.filter({ hasText: 'Size M · Stone' })).toContainText('$796')
    await expect(page.getByText('Size S · Stone')).toBeVisible()
  })

  test('applies and removes promo codes and recalculates totals', async ({ page }) => {
    await addTrenchToBag(page)
    await page.goto('/cart')
    const summary = page.getByRole('complementary', { name: 'Order summary' })

    await summary.getByRole('textbox', { name: 'Promo code' }).fill('bogus')
    await summary.getByRole('button', { name: 'Apply' }).click()
    await expect(summary.getByText(/isn’t valid/)).toBeVisible()

    await summary.getByRole('textbox', { name: 'Promo code' }).fill('welcome10')
    await summary.getByRole('button', { name: 'Apply' }).click()
    await expect(summary.getByText('Discount (WELCOME10)').locator('..')).toContainText('−$39.80')
    // $398 − 10% = $358.20, above the free-shipping threshold.
    await expect(summary.locator('dt', { hasText: /^Total$/ }).locator('..')).toContainText('$358.20')
    await expect(summary.getByText('Estimated shipping').locator('..')).toContainText('Free')

    await summary.getByRole('button', { name: /remove promo code/i }).click()
    await expect(summary.locator('dt', { hasText: /^Total$/ }).locator('..')).toContainText('$398.00')
  })

  test('explains why an expired code cannot be used', async ({ page }) => {
    await addTrenchToBag(page)
    await page.goto('/cart')
    const summary = page.getByRole('complementary', { name: 'Order summary' })
    await summary.getByRole('textbox', { name: 'Promo code' }).fill('SUMMER25')
    await summary.getByRole('button', { name: 'Apply' }).click()
    await expect(summary.getByText('SUMMER25 has expired.')).toBeVisible()
  })

  test('the bag and promo survive a reload', async ({ page }) => {
    await addTrenchToBag(page)
    await page.goto('/cart')
    await page.getByRole('textbox', { name: 'Promo code' }).fill('FREESHIP')
    await page.getByRole('button', { name: 'Apply' }).click()
    await expect(page.getByText('FREESHIP', { exact: false }).first()).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: /your bag/i })).toContainText('1 item')
    await expect(page.getByRole('link', { name: TRENCH.name })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Remove promo code FREESHIP' })).toBeVisible()
  })

  test('an empty bag offers a way back to the shop', async ({ page }) => {
    await page.goto('/cart')
    await expect(page.getByRole('heading', { name: /your bag is empty/i })).toBeVisible()
    await page.getByRole('link', { name: 'Continue shopping' }).click()
    await expect(page).toHaveURL(/\/shop/)
  })

  test('checkout redirects to the bag when it is empty', async ({ page }) => {
    await page.goto('/checkout/shipping')
    await expect(page).toHaveURL(/\/cart/)
  })
})
