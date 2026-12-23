import { expect, test } from './support'

test.describe('search', () => {
  test('overlay suggests searches, returns results and navigates by keyboard', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('banner').getByRole('button', { name: 'Search', exact: true }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('searchbox', { name: 'Search Veloura' })).toBeFocused()
    await expect(dialog.getByRole('heading', { name: 'Suggested searches' })).toBeVisible()

    await page.keyboard.type('coat')
    await expect(dialog.getByText(/^\d+ results?$/)).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await expect(dialog.locator('[data-search-item]').first()).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/products\//)
    await expect(dialog).toBeHidden()
  })

  test('submitting opens the results page and records a recent search', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('banner').getByRole('button', { name: 'Search', exact: true }).click()
    await page.keyboard.type('linen')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/search\?q=linen/)
    await expect(page.getByRole('heading', { level: 1, name: 'Results for “linen”' })).toBeVisible()

    await page.getByRole('banner').getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Recent searches' })).toBeVisible()
    await expect(page.getByRole('dialog').getByRole('button', { name: 'linen', exact: true })).toBeVisible()
  })

  test('shows a no-results state with suggestions', async ({ page }) => {
    await page.goto('/search?q=zzzzqx')
    await expect(page.getByRole('heading', { name: 'No results for “zzzzqx”' })).toBeVisible()
    await page.goto('/')
    await page.getByRole('banner').getByRole('button', { name: 'Search', exact: true }).click()
    await page.keyboard.type('zzzzqx')
    await expect(page.getByRole('dialog').getByText('No results for “zzzzqx”')).toBeVisible()
  })

  test('Escape closes the overlay and returns focus to the trigger', async ({ page }) => {
    await page.goto('/')
    const trigger = page.getByRole('banner').getByRole('button', { name: 'Search', exact: true })
    await trigger.click()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(trigger).toBeFocused()
  })
})
