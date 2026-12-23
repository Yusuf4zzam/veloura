import { choose, expect, ignoreExpectedApiErrors, test, TRENCH } from './support'

test.describe('product page', () => {
  test('shows gallery, price, colours, sizes, shipping and related products', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await expect(page).toHaveTitle(/Classic Belted Trench/)
    await expect(page.getByRole('heading', { level: 1, name: TRENCH.name })).toBeVisible()
    await expect(page.locator('main p').filter({ hasText: /^Price \$398$/ })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Stone' })).toBeChecked()
    await expect(page.getByRole('radio', { name: 'Black' })).toBeEnabled()
    await expect(page.getByText(/free returns within 30 days/i)).toBeVisible()
    await expect(page.getByRole('heading', { name: 'You may also like' })).toBeVisible()
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1)
  })

  test('gallery thumbnails switch the main image', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    const thumbs = page.getByRole('button', { name: /show image/i })
    await expect(thumbs).toHaveCount(3)
    await thumbs.nth(1).click()
    await expect(thumbs.nth(1)).toHaveAttribute('aria-current', 'true')
    await expect(thumbs.nth(0)).toHaveAttribute('aria-current', 'false')
  })

  test('requires a size before adding to the bag', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
    await expect(page.getByRole('alert')).toHaveText('Please select a size.')
    await expect(page.getByRole('button', { name: 'Open shopping bag' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Open shopping bag', exact: true })).toBeVisible()

    await choose(page, 'M', true)
    await expect(page.getByRole('alert')).toHaveCount(0)
  })

  test('size and colour choices end up in the bag as one variant line', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await choose(page, 'Black')
    await choose(page, 'L', true)
    await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
    await expect(page.getByText('Added to your bag')).toBeVisible()

    await page.getByRole('button', { name: 'Open shopping bag' }).click()
    const drawer = page.getByRole('dialog', { name: /your bag/i })
    await expect(drawer.getByText('Size L · Black')).toBeVisible()
    await expect(drawer.getByRole('link', { name: TRENCH.name })).toBeVisible()
  })

  test('quantity is limited by the stock of the chosen size', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    // XL has only 2 units in the catalogue.
    await choose(page, 'XL', true)
    await expect(page.getByText('Only 2 left in this size')).toBeVisible()
    const increase = page.getByRole('button', { name: /increase quantity/i })
    await increase.click()
    await expect(page.getByLabel(/^Quantity of/)).toHaveText('2')
    await expect(increase).toBeDisabled()
  })

  test('size guide opens as a dialog and closes with Escape', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await page.getByRole('button', { name: 'Size guide' }).click()
    const dialog = page.getByRole('dialog', { name: 'Size guide' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('table')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('button', { name: 'Size guide' })).toBeFocused()
  })

  test('a sold-out product cannot be bought', async ({ page }) => {
    await page.goto('/products/sand-oversized-blazer')
    await expect(page.getByRole('button', { name: 'Sold out' })).toBeDisabled()
  })

  test('shows a sale price with the original struck through', async ({ page }) => {
    await page.goto('/products/terracotta-raglan-knit')
    const price = page.locator('main p').filter({ hasText: 'Sale price' }).first()
    await expect(price).toContainText('$138')
    await expect(price.locator('s')).toContainText('$172')
  })

  test('visited products appear under recently viewed', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await expect(page.getByRole('heading', { level: 1, name: TRENCH.name })).toBeVisible()
    await page.getByRole('link', { name: 'Shop', exact: true }).first().click()
    await page.goto('/products/tan-leather-tote')
    await expect(page.getByRole('region', { name: 'Recently viewed' })).toContainText(TRENCH.name)
  })

  test('an unknown product shows a helpful not-found state', async ({ page, consoleErrors }) => {
    await page.goto('/products/does-not-exist')
    await expect(page.getByRole('heading', { name: 'This piece is no longer available' })).toBeVisible()
    ignoreExpectedApiErrors(consoleErrors, 404)
    await expect(page.getByRole('link', { name: /shop/i }).first()).toBeVisible()
  })
})
