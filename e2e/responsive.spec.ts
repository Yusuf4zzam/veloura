import { choose, expect, test, TRENCH } from './support'

const WIDTHS = [375, 390, 768, 1024, 1440] as const
const ROUTES = ['/', '/shop', `/products/${TRENCH.slug}`, '/search?q=coat', '/cart', '/wishlist', '/sign-in', '/checkout/contact', '/pages/shipping-returns']

// Layout checks only need one engine; Firefox is covered by the functional suites.
test.describe('responsive layout', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'layout is verified in Chromium')

  for (const width of WIDTHS) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      // Put something in the bag so checkout is reachable.
      await page.goto(`/products/${TRENCH.slug}`)
      await choose(page, 'M', true)
      await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
      await expect(page.getByText('Added to your bag')).toBeVisible()

      for (const route of ROUTES) {
        await page.goto(route)
        await page.waitForLoadState('networkidle')
        await expect(page.locator('h1').first()).toBeVisible()
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${route} overflows at ${width}px`).toBe(0)
      }
    })
  }

  test('desktop navigation appears at xl and collapses into the menu below it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden()

    await page.setViewportSize({ width: 1024, height: 900 })
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible()
  })

  test('the shop grid adapts its column count to the viewport', async ({ page }) => {
    const columns = async (width: number) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/shop')
      await expect(page.locator('main article').first()).toBeVisible()
      return page.locator('main article').evaluateAll((cards) => new Set(cards.slice(0, 12).map((c) => Math.round(c.getBoundingClientRect().left))).size)
    }
    expect(await columns(375)).toBe(2)
    expect(await columns(768)).toBe(3)
    expect(await columns(1440)).toBe(4)
  })
})
