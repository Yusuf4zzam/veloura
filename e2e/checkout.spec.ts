import { addTrenchToBag, checkoutToReview, choose, DEMO, expect, fillShipping, ignoreExpectedApiErrors, signInAsDemo, test, TRENCH } from './support'

test.describe('checkout', () => {
  test.beforeEach(async ({ page }) => {
    await addTrenchToBag(page)
  })

  test('completes an order with cash on delivery and clears the bag', async ({ page }) => {
    await checkoutToReview(page)
    await expect(page.getByRole('complementary', { name: /order summary/i })).toContainText(TRENCH.name)
    await expect(page.getByText('amelia@example.test')).toBeVisible()
    await expect(page.getByText('Cash on Delivery', { exact: false })).toBeVisible()

    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page).toHaveURL(/\/order-confirmation\/ord-/)
    await expect(page.getByRole('heading', { level: 1, name: 'Thank you, Amelia' })).toBeVisible()
    await expect(page.getByTestId('order-number')).toHaveText(/^VL-\d{4}-\d{5}$/)

    // The bag was emptied and checkout data discarded.
    await page.goto('/cart')
    await expect(page.getByRole('heading', { name: /your bag is empty/i })).toBeVisible()
  })

  test('validates every step before moving on', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await expect(page.getByText('Enter a valid email address')).toBeVisible()

    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await expect(page).toHaveURL(/\/checkout\/shipping/)

    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    for (const message of ['Enter your first name', 'Enter your last name', 'Enter your street address', 'Enter your city', 'Enter your state or region', 'Enter a valid postcode']) {
      await expect(page.getByText(message)).toBeVisible()
    }
    await expect(page).toHaveURL(/\/checkout\/shipping/)
  })

  test('cannot skip ahead to a step whose data is missing', async ({ page }) => {
    await page.goto('/checkout/review')
    await expect(page).toHaveURL(/\/checkout\/contact/)
  })

  test('keeps entered data when going back and forth between steps', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await fillShipping(page)
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await choose(page, /express/i)
    await page.getByRole('button', { name: 'Continue to payment' }).click()

    await page.getByRole('link', { name: 'Back', exact: true }).click()
    await expect(page.getByRole('radio', { name: /express/i })).toBeChecked()
    await page.getByRole('link', { name: 'Back', exact: true }).click()
    await expect(page.getByLabel('First name')).toHaveValue('Amelia')
    await expect(page.getByLabel('Postcode')).toHaveValue('97205')
    await page.getByRole('link', { name: 'Back', exact: true }).click()
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('amelia@example.test')
  })

  test('the order summary stays visible and reflects the delivery method', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/checkout/contact')
    const summary = page.getByRole('complementary', { name: /order summary/i })
    await expect(summary).toBeVisible()
    await expect(summary).toContainText(TRENCH.name)
    await expect(summary.locator('dt', { hasText: /shipping/i }).locator('..')).toContainText('Free')

    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await fillShipping(page)
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await choose(page, /next-day/i)
    await expect(summary.locator('dt', { hasText: /shipping|delivery/i }).last().locator('..')).toContainText('$28.00')
  })

  test('pays by demo card, shows card errors and then confirms with the card summary', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await fillShipping(page)
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await page.getByRole('button', { name: 'Continue to payment' }).click()

    await choose(page, /credit or debit card/i)
    await page.getByRole('button', { name: 'Review order' }).click()
    await expect(page.getByText('Enter a valid card number')).toBeVisible()
    await expect(page.getByText('Use the format MM/YY')).toBeVisible()

    await page.getByLabel('Name on card').fill('Amelia Hart')
    await page.getByLabel('Card number').fill('4242 4242 4242 4241')
    await page.getByLabel('Expiry (MM/YY)').fill('01/20')
    await page.getByLabel('Security code').fill('123')
    await page.getByRole('button', { name: 'Review order' }).click()
    await expect(page.getByText('Enter a valid card number')).toBeVisible()
    await expect(page.getByText('This card has expired')).toBeVisible()

    await page.getByLabel('Card number').fill('4242 4242 4242 4242')
    await page.getByLabel('Expiry (MM/YY)').fill('12/39')
    await page.getByRole('button', { name: 'Review order' }).click()
    await expect(page.getByText('Visa ending 4242')).toBeVisible()

    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByRole('heading', { level: 1, name: /thank you/i })).toBeVisible()
    await expect(page.getByText('Visa ending 4242')).toBeVisible()
  })

  test('card details are never written to browser storage', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await fillShipping(page)
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await page.getByRole('button', { name: 'Continue to payment' }).click()
    await choose(page, /credit or debit card/i)
    await page.getByLabel('Name on card').fill('Amelia Hart')
    await page.getByLabel('Card number').fill('4242 4242 4242 4242')
    await page.getByLabel('Expiry (MM/YY)').fill('12/39')
    await page.getByLabel('Security code').fill('987')
    await page.getByRole('button', { name: 'Review order' }).click()
    await expect(page.getByText('Visa ending 4242')).toBeVisible()

    const stored = await page.evaluate(() => JSON.stringify({ ...window.localStorage }) + JSON.stringify({ ...window.sessionStorage }))
    expect(stored).not.toContain('4242424242424242')
    expect(stored).not.toContain('4242 4242 4242 4242')
    expect(stored).not.toContain('987')
  })

  test('shows a clear message when the card is declined and lets the customer retry', async ({ page, consoleErrors }) => {
    await page.goto('/checkout')
    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await fillShipping(page)
    await page.getByRole('button', { name: 'Continue to delivery' }).click()
    await page.getByRole('button', { name: 'Continue to payment' }).click()
    await choose(page, /credit or debit card/i)
    await page.getByLabel('Name on card').fill('Amelia Hart')
    await page.getByLabel('Card number').fill('4000 0000 0000 0002')
    await page.getByLabel('Expiry (MM/YY)').fill('12/39')
    await page.getByLabel('Security code').fill('123')
    await page.getByRole('button', { name: 'Review order' }).click()
    await page.getByRole('button', { name: 'Place order' }).click()

    await expect(page.getByRole('alert')).toContainText('declined')
    await expect(page).toHaveURL(/\/checkout\/review/)
    ignoreExpectedApiErrors(consoleErrors, 402)
    await expect(page.getByRole('button', { name: 'Place order' })).toBeEnabled()
  })

  test('the new order appears in the demo account order history', async ({ page }) => {
    await checkoutToReview(page, DEMO.email)
    await page.getByRole('button', { name: 'Place order' }).click()
    const number = await page.getByTestId('order-number').innerText()

    await signInAsDemo(page)
    await page.goto('/account/orders')
    await expect(page.getByRole('heading', { name: 'Order history' })).toBeVisible()
    await expect(page.getByText(number)).toBeVisible()

    await page.getByRole('link', { name: `View order ${number}` }).click()
    await expect(page.getByRole('heading', { level: 2, name: `Order ${number}` })).toBeVisible()
    await expect(page.getByText(TRENCH.name)).toBeVisible()
  })
})
