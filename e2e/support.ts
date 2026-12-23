import AxeBuilder from '@axe-core/playwright'
import { expect, test as base, type Locator, type Page } from '@playwright/test'

/**
 * Firefox reports requests that were cancelled because the test navigated away (page.goto, reload,
 * back) as errors: aborted font downloads (NS_BINDING_ABORTED) and fetches the service worker was still
 * answering. These come from the navigation, not from the app, so they are not treated as failures.
 */
function isNavigationAbort(text: string): boolean {
  return text.includes('2152398850') || text.includes('A ServiceWorker intercepted the request and encountered an unexpected error')
}

/**
 * Shared test fixture:
 *  - runs the mock API with no artificial latency so tests are fast and deterministic,
 *  - fails any test that logs a console error or throws an uncaught exception.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error' && !isNavigationAbort(message.text())) errors.push(message.text())
      })
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript(() => {
        window.localStorage.setItem('veloura:mock', JSON.stringify({ speed: 'instant', failRequests: false }))
      })
      await use(errors)
      expect(errors, 'no console errors or uncaught exceptions').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/**
 * Selects a radio by clicking its label, the way a person does. The native inputs are visually hidden,
 * and clicking the label works the same in every engine.
 */
export async function choose(page: Page, name: string | RegExp, exact = false): Promise<void> {
  const radio = page.getByRole('radio', { name, exact })
  await radio.locator('xpath=ancestor::label[1]').click()
  await expect(radio).toBeChecked()
}

/**
 * Opens a Radix select by its accessible name and picks an option with the mouse, then waits for the popover to
 * finish its exit animation so the next step never races it.
 */
export async function pickOption(page: Page, label: string | RegExp, option: string | RegExp): Promise<void> {
  await page.getByRole('combobox', { name: label }).click()
  await page.getByRole('option', { name: option, exact: typeof option === 'string' }).click()
  await expect(page.getByRole('listbox')).toBeHidden()
}

/**
 * Waits until keyboard focus is inside an overlay. Radix registers an overlay for Escape and focus trapping in an
 * effect right after it appears, so a key sent the instant the element is visible can be missed. People never
 * press keys that quickly; tests should wait for the same moment a person would.
 */
export async function waitForFocusInside(overlay: Locator): Promise<void> {
  await expect.poll(() => overlay.evaluate((element) => element.contains(document.activeElement))).toBe(true)
}

/**
 * Waits for an overlay's opening animation to finish. While a second overlay is still settling on top of another,
 * Radix has not yet moved the Escape handler to the top layer, so a key sent within a few milliseconds reaches both.
 * A person cannot press a key that quickly, so tests wait for the same moment.
 */
export async function waitForOverlaySettled(overlay: Locator): Promise<void> {
  await overlay.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)))
}

/**
 * Some tests deliberately trigger an API error (404, 401, 402, 409). Chromium reports the failed
 * request as a console error, Firefox does not, so these are removed without asserting either way.
 */
export function ignoreExpectedApiErrors(consoleErrors: string[], ...statuses: number[]): void {
  const unexpected = consoleErrors.filter((message) => !statuses.some((status) => message.includes(String(status))))
  consoleErrors.length = 0
  consoleErrors.push(...unexpected)
}

export const DEMO = { email: 'demo@veloura.test', password: 'Veloura!2025' }

/** Signs in through the real form and waits until the session is established. */
export async function signInAsDemo(page: Page): Promise<void> {
  await page.goto('/sign-in')
  await page.getByRole('textbox', { name: 'Email' }).fill(DEMO.email)
  await page.getByLabel('Password').fill(DEMO.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page).toHaveURL(/\/account$/)
}

/** A product with plenty of stock in size M, used by most purchase flows. */
export const TRENCH = { slug: 'classic-belted-trench', name: 'Classic Belted Trench', priceCents: 39_800 }

export async function addTrenchToBag(page: Page, size = 'M'): Promise<void> {
  await page.goto(`/products/${TRENCH.slug}`)
  await choose(page, size, true)
  await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
  await expect(page.getByRole('button', { name: /added to bag/i })).toBeVisible()
}

export async function fillShipping(page: Page): Promise<void> {
  await page.getByLabel('First name').fill('Amelia')
  await page.getByLabel('Last name').fill('Hart')
  await page.getByLabel('Address', { exact: true }).fill('14 Linden Row')
  await page.getByLabel('City').fill('Portland')
  await page.getByLabel('State / region').fill('Oregon')
  await page.getByLabel('Postcode').fill('97205')
  await pickOption(page, 'Country', 'United States')
}

/** Walks the checkout from the contact step to the review step with cash on delivery. */
export async function checkoutToReview(page: Page, email = 'amelia@example.test'): Promise<void> {
  await page.goto('/checkout')
  await page.getByRole('textbox', { name: 'Email' }).fill(email)
  await page.getByRole('button', { name: 'Continue to shipping' }).click()
  await fillShipping(page)
  await page.getByRole('button', { name: 'Continue to delivery' }).click()
  await page.getByRole('button', { name: 'Continue to payment' }).click()
  await choose(page, /cash on delivery/i)
  await page.getByRole('button', { name: 'Review order' }).click()
  await expect(page.getByRole('heading', { name: /review/i })).toBeVisible()
}

export async function expectNoAxeViolations(page: Page, context: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target.join(' ')} — ${v.nodes[0]?.failureSummary?.replace(/\s+/g, ' ').slice(0, 260)}`)
  expect(summary, `axe violations on ${context}`).toEqual([])
}
