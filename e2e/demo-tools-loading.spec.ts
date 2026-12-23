import type { Page } from '@playwright/test'
import { expect, test } from './support'

const CHUNK = '**/assets/demo-tools-*.js'
const CHUNK_URL = /\/assets\/demo-tools-[^/]+\.js/

const openButton = (page: Page) => page.getByRole('button', { name: /demo tools/i })
const toolsDialog = (page: Page) => page.getByRole('dialog', { name: 'Demo tools' })

/**
 * Page routing cannot see requests that the mock API's service worker answers, so the tests that delay or fail the
 * download run without it, on a static page that needs no API. That mode logs the worker failing to start, and
 * browsers report an aborted download in the console. The app handles both, so neither counts as a failure.
 */
function ignoreExpectedNoise(consoleErrors: string[]): void {
  const unexpected = consoleErrors.filter((message) => !/Mock API failed to start|JSHandle@object|Failed to load resource|dynamically imported module/i.test(message))
  consoleErrors.length = 0
  consoleErrors.push(...unexpected)
}

const STATIC_PAGE = '/pages/size-guide'

test.describe('demo tools loading', () => {
  test('nothing is downloaded until the dialog is opened', async ({ page }) => {
    const requested: string[] = []
    page.on('request', (request) => CHUNK_URL.test(request.url()) && requested.push(request.url()))

    await page.goto('/')
    await expect(openButton(page)).toBeVisible()
    await page.waitForLoadState('networkidle')
    expect(requested).toEqual([])

    await openButton(page).click()
    await expect(toolsDialog(page).getByRole('switch', { name: /simulate api failures/i })).toBeVisible()
    expect(requested).toHaveLength(1)
  })

  test.describe('without the mock API worker', () => {
    test.use({ serviceWorkers: 'block' })

    test('a slow download shows a loading state, then the controls', async ({ page, consoleErrors }) => {
      await page.route(CHUNK, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1500))
        await route.continue()
      })
      await page.goto(STATIC_PAGE)
      await openButton(page).click()

      await expect(toolsDialog(page).getByRole('status')).toHaveText(/loading demo tools/i)
      await expect(toolsDialog(page).getByRole('switch', { name: /simulate api failures/i })).toBeVisible({ timeout: 10_000 })
      await expect(toolsDialog(page).getByRole('status')).toBeHidden()

      await page.keyboard.press('Escape')
      await expect(toolsDialog(page)).toBeHidden()
      await expect(openButton(page)).toBeFocused()
      ignoreExpectedNoise(consoleErrors)
    })

    test('a failed download only affects the dialog, and trying again recovers', async ({ page, consoleErrors }) => {
      let failing = true
      await page.route(CHUNK, (route) => (failing ? route.abort() : route.continue()))
      await page.goto(STATIC_PAGE)
      await openButton(page).click()

      await expect(toolsDialog(page).getByRole('alert')).toContainText('did not load')
      // The page behind the dialog is intact: no route error screen, header and content still there. Radix hides
      // the page from the accessibility tree while a modal is open, so these use plain locators instead of roles.
      await expect(page.getByText('Something went wrong')).toHaveCount(0)
      await expect(page.locator('header').first()).toBeVisible()
      await expect(page.locator('main h1')).toHaveText('Size guide')

      // The dialog still closes with Escape and gives focus back.
      await page.keyboard.press('Escape')
      await expect(toolsDialog(page)).toBeHidden()
      await expect(openButton(page)).toBeFocused()
      await expect(page.getByText('Something went wrong')).toHaveCount(0)

      failing = false
      await openButton(page).click()
      await toolsDialog(page).getByRole('button', { name: 'Try again' }).click()
      await expect(toolsDialog(page).getByRole('switch', { name: /simulate api failures/i })).toBeVisible()
      ignoreExpectedNoise(consoleErrors)
    })

    test('leaving the page while the download is in flight causes no error', async ({ page, consoleErrors }) => {
      await page.route(CHUNK, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 4000))
        await route.continue().catch(() => undefined)
      })
      await page.goto(STATIC_PAGE)
      await openButton(page).click()
      await expect(toolsDialog(page).getByRole('status')).toBeVisible()

      await page.goto('/sign-in')
      await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible()
      await page.waitForTimeout(500)
      ignoreExpectedNoise(consoleErrors)
    })
  })
})
