import { addTrenchToBag, expect, fillShipping, signInAsDemo, test, TRENCH, waitForFocusInside, waitForOverlaySettled } from './support'

test.describe('shared controls and overlays', () => {
  test('the sort select opens with the keyboard, picks an option and gives focus back', async ({ page }) => {
    await page.goto('/shop')
    const sort = page.getByRole('combobox', { name: 'Sort products' })
    await sort.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('listbox')).toBeVisible()
    // Wait for Radix to move focus onto the current option before sending more keys, as a person naturally would.
    await expect(page.getByRole('option', { name: 'Featured' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('option', { name: 'Newest' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/sort=newest/)
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(sort).toBeFocused()
  })

  test('Escape closes an open select without changing the value', async ({ page }) => {
    await page.goto('/shop')
    const sort = page.getByRole('combobox', { name: 'Sort products' })
    await sort.click()
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(page).toHaveURL(/\/shop$/)
    await expect(sort).toHaveText('Featured')
  })

  test('product accordions expand and collapse independently', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    const details = page.getByRole('button', { name: /details & care/i })
    const shipping = page.getByRole('button', { name: /shipping & returns/i })
    await expect(details).toHaveAttribute('aria-expanded', 'true')
    await expect(shipping).toHaveAttribute('aria-expanded', 'false')

    await shipping.click()
    await expect(shipping).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('region', { name: /shipping & returns/i })).toBeVisible()
    await expect(page.getByRole('region', { name: /details & care/i })).toBeVisible()

    await details.click()
    await expect(details).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('region', { name: /details & care/i })).toBeHidden()
    await expect(page.getByRole('region', { name: /shipping & returns/i })).toBeVisible()
  })

  test('icon buttons reveal a tooltip on hover and keyboard focus', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Search' }).hover()
    await expect(page.getByRole('tooltip')).toHaveText('Search')
    await page.mouse.move(600, 500, { steps: 8 })
    await expect(page.getByRole('tooltip')).toHaveCount(0)

    await page.getByRole('button', { name: 'Search' }).focus()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeFocused()
    await expect(page.getByRole('tooltip', { name: 'Sign in' })).toBeVisible()
  })

  test('the cart drawer returns focus to the bag button when it closes', async ({ page }) => {
    await page.goto('/')
    const bag = page.getByRole('button', { name: /open shopping bag/i })
    await bag.focus()
    await page.keyboard.press('Enter')
    const drawer = page.getByRole('dialog', { name: /your bag/i })
    await expect(drawer).toBeVisible()
    await waitForFocusInside(drawer)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(bag).toBeFocused()
  })

  test('the header account menu lists account pages and signs out to the home page', async ({ page }) => {
    await signInAsDemo(page)
    await page.getByRole('button', { name: 'Your account' }).click()
    await expect(page.getByRole('menuitem', { name: 'Orders' })).toBeVisible()
    await page.getByRole('menuitem', { name: 'Orders' }).click()
    await expect(page).toHaveURL(/\/account\/orders$/)

    await page.getByRole('button', { name: 'Your account' }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  })

  test('demo tools: a destructive reset needs confirming and Escape only closes the confirmation', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /demo tools/i }).click()
    const tools = page.getByRole('dialog', { name: 'Demo tools' })

    const failures = tools.getByRole('switch', { name: /simulate api failures/i })
    await expect(failures).toHaveAttribute('aria-checked', 'false')
    await failures.click()
    await expect(failures).toHaveAttribute('aria-checked', 'true')
    await failures.click()

    await tools.getByRole('combobox', { name: 'Network speed' }).click()
    await page.getByRole('option', { name: 'Instant' }).click()

    await tools.getByRole('button', { name: 'Reset demo data' }).click()
    const confirm = page.getByRole('alertdialog', { name: 'Reset demo data?' })
    await expect(confirm).toBeVisible()
    await expect(confirm.getByRole('button', { name: 'Keep my data' })).toBeFocused()
    await waitForOverlaySettled(confirm)
    await page.keyboard.press('Escape')
    await expect(confirm).toBeHidden()
    await expect(tools).toBeVisible()
    await expect(tools.getByRole('button', { name: 'Reset demo data' })).toBeFocused()
  })

  test('delivery options can be chosen with the arrow keys', async ({ page }) => {
    await addTrenchToBag(page)
    await page.goto('/checkout')
    await page.getByRole('textbox', { name: 'Email' }).fill('keys@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await fillShipping(page)
    await page.getByRole('button', { name: 'Continue to delivery' }).click()

    const standard = page.getByRole('radio', { name: /standard/i })
    const express = page.getByRole('radio', { name: /express/i })
    await expect(standard).toBeChecked()
    await standard.focus()
    // Radix selects the focused radio only while the arrow key is held, so hold it briefly like a person does.
    await page.keyboard.press('ArrowDown', { delay: 60 })
    await expect(express).toBeChecked()
    await expect(standard).not.toBeChecked()
  })

  test('with reduced motion, overlays fade instead of sliding', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: /open shopping bag/i }).click()
    const drawer = page.getByRole('dialog', { name: /your bag/i })
    await expect(drawer).toBeVisible()
    await waitForFocusInside(drawer)
    const animation = await drawer.evaluate((element) => getComputedStyle(element).animationName)
    expect(animation).toBe('overlay-in')
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
  })

  test('validation messages appear next to the field and are announced', async ({ page }) => {
    await addTrenchToBag(page)
    await page.goto('/checkout')
    await page.getByRole('textbox', { name: 'Email' }).fill('not-an-email')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    const error = page.getByRole('alert')
    await expect(error).toHaveText('Enter a valid email address')
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription(/Enter a valid email address/)
  })
})
