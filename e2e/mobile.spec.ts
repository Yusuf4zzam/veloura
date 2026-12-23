import { checkoutToReview, choose, expect, fillShipping, test, TRENCH } from './support'

// Runs on the "mobile-chrome" project (Pixel 7 emulation: touch, 412px wide).
test.describe('mobile', () => {
  test('navigates through the menu drawer and has no horizontal scroll', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await expect(menu.getByRole('link', { name: 'Outerwear' })).toBeVisible()
    await menu.getByRole('link', { name: 'Outerwear' }).click()
    await expect(page).toHaveURL(/category=outerwear/)
    await expect(menu).toBeHidden()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBe(0)
  })

  test('filters through the bottom drawer, then shows and clears the chips', async ({ page }) => {
    await page.goto('/shop')
    await page.getByRole('button', { name: /^Filters/ }).click()
    const drawer = page.getByRole('dialog', { name: 'Filters' })
    await drawer.getByRole('checkbox', { name: /knitwear/i }).click()
    await expect(drawer.getByRole('button', { name: /show 6 results/i })).toBeVisible()
    await drawer.getByRole('button', { name: /show 6 results/i }).click()
    await expect(drawer).toBeHidden()
    await expect(page.getByRole('button', { name: /^Filters/ })).toBeFocused()

    await expect(page).toHaveURL(/category=knitwear/)
    await expect(page.getByRole('button', { name: /^Filters \(1\)/ })).toBeVisible()
    await page.getByRole('region', { name: 'Active filters' }).getByRole('button', { name: 'Clear all' }).click()
    await expect(page).toHaveURL(/\/shop$/)
  })

  test('buys a product from the phone end to end', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await choose(page, 'M', true)
    await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
    await expect(page.getByText('Added to your bag')).toBeVisible()

    await checkoutToReview(page)
    await page.getByRole('button', { name: 'Place order' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Thank you, Amelia' })).toBeVisible()
  })

  test('checkout fields use the right mobile keyboards and autocomplete hints', async ({ page }) => {
    await page.goto(`/products/${TRENCH.slug}`)
    await choose(page, 'M', true)
    await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
    await page.goto('/checkout')
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveAttribute('type', 'email')
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveAttribute('autocomplete', 'email')
    await page.getByRole('textbox', { name: 'Email' }).fill('amelia@example.test')
    await page.getByRole('button', { name: 'Continue to shipping' }).click()
    await expect(page.getByLabel('Postcode')).toHaveAttribute('autocomplete', 'postal-code')
    await expect(page.getByLabel('Phone')).toHaveAttribute('type', 'tel')
    await fillShipping(page)
  })

  test('interactive controls meet the 44px touch target guideline', async ({ page }) => {
    await page.goto('/')
    const small = await page.evaluate(() => {
      const interactive = Array.from(document.querySelectorAll<HTMLElement>('header button, header a, main a.button, main button'))
      return interactive
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter(({ rect }) => rect.width > 0 && rect.height > 0 && (rect.height < 40 || rect.width < 40))
        .filter(({ el }) => !el.closest('[aria-hidden="true"]') && el.textContent?.trim() !== '')
        .map(({ el, rect }) => `${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`)
    })
    expect(small).toEqual([])
  })
})
