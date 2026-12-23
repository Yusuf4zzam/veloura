import { addTrenchToBag, expect, expectNoAxeViolations, signInAsDemo, test, TRENCH } from './support'

// Automated WCAG 2.2 A/AA checks with axe-core. Automated checks cover only part of WCAG:
// keyboard, focus and screen-reader behaviour are covered separately in the functional specs.
test.describe('accessibility (axe)', () => {
  const pages: [string, string][] = [
    ['home', '/'],
    ['shop', '/shop'],
    ['shop with filters', '/shop?category=knitwear&size=M&color=Black'],
    ['product', `/products/${TRENCH.slug}`],
    ['sold-out product', '/products/sand-oversized-blazer'],
    ['search results', '/search?q=coat'],
    ['empty bag', '/cart'],
    ['empty wishlist', '/wishlist'],
    ['sign in', '/sign-in'],
    ['register', '/register'],
    ['info page', '/pages/shipping-returns'],
    ['not found', '/no-such-page'],
  ]

  for (const [name, url] of pages) {
    test(`${name} has no detectable violations`, async ({ page }) => {
      await page.goto(url)
      await expect(page.locator('main h1, #main h1').first()).toBeVisible()
      // Let skeletons resolve and entrance animations settle so contrast is measured on final colours.
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(900)
      await expectNoAxeViolations(page, name)
    })
  }

  test('bag page, drawer and checkout steps have no detectable violations', async ({ page }) => {
    await addTrenchToBag(page)
    await page.goto('/cart')
    await expect(page.getByRole('heading', { level: 1, name: /your bag/i })).toBeVisible()
    // A transient toast may still overlap page controls; measure the settled page.
    await expect(page.getByText('Added to your bag')).toBeHidden({ timeout: 10_000 })
    await page.waitForTimeout(900)
    await expectNoAxeViolations(page, 'cart')

    await page.getByRole('button', { name: /Open shopping bag/ }).click()
    await expect(page.getByRole('dialog', { name: /your bag/i })).toBeVisible()
    await page.waitForTimeout(600)
    await expectNoAxeViolations(page, 'cart drawer')
    await page.keyboard.press('Escape')

    await page.goto('/checkout')
    await expect(page.getByRole('heading', { name: 'Contact information' })).toBeVisible()
    await expectNoAxeViolations(page, 'checkout contact')
    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await expect(page.getByRole('heading', { name: /shipping/i }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await expect(page.getByText('Enter your first name')).toBeVisible()
    await expectNoAxeViolations(page, 'checkout shipping with errors')
  })

  test('dialogs and the account area have no detectable violations', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await page.getByRole('button', { name: 'Size guide' }).click()
    await expect(page.getByRole('dialog', { name: 'Size guide' })).toBeVisible()
    await page.waitForTimeout(600)
    await expectNoAxeViolations(page, 'size guide dialog')
    await page.keyboard.press('Escape')

    await page.getByRole('banner').getByRole('button', { name: 'Search', exact: true }).click()
    await page.keyboard.type('coat')
    await expect(page.getByRole('dialog').getByText(/^\d+ results?$/)).toBeVisible()
    await page.waitForTimeout(600)
    await expectNoAxeViolations(page, 'search overlay')
    await page.keyboard.press('Escape')

    await signInAsDemo(page)
    await expect(page.getByRole('heading', { name: /^Hello, / })).toBeVisible()
    await expectNoAxeViolations(page, 'account overview')
    await page.goto('/account/orders')
    await expect(page.getByRole('heading', { name: 'Order history' })).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expectNoAxeViolations(page, 'order history')
  })
})
