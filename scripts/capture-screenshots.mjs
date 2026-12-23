// Captures the README screenshots from the production build with Playwright.
//
//   npm run build && npm run screenshots
//
// It starts `vite preview` on its own port, drives the real UI with demo data (the demo account, a
// populated bag with a promo code, a card payment with the published test card, a placed order) and
// writes PNGs to docs/screenshots/. The server it starts is stopped when the script ends.
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const PORT = 4174
const BASE = `http://127.0.0.1:${PORT}`
const OUT = fileURLToPath(new URL('../docs/screenshots/', import.meta.url))
const DEMO = { email: 'demo@veloura.test', password: 'Veloura!2025' }

const server = spawn('node', [fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url)), 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
const stopServer = () => server.kill('SIGTERM')
process.on('exit', stopServer)

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      if ((await fetch(BASE)).ok) return
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error('vite preview did not start')
}

/** Scrolls the whole page so lazy images load, waits for fonts and images, then returns to the top. */
async function settle(page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight / 2, 300)
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((resolve) => setTimeout(resolve, 120))
    }
    // The site uses smooth scrolling; 'instant' keeps the sticky header at the top for the capture.
    window.scrollTo({ top: 0, behavior: 'instant' })
    await document.fonts.ready
    // Only images that take up space can be waited for; hidden lazy images (e.g. in closed menus) never load.
    const visible = [...document.images].filter((img) => img.getBoundingClientRect().width > 0)
    const loaded = Promise.all(visible.map((img) => (img.complete ? null : new Promise((resolve) => { img.onload = img.onerror = resolve }))))
    await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, 8000))])
  })
  // Toasts from earlier steps are not part of the page being documented.
  await page.addStyleTag({ content: '[data-sonner-toaster] { display: none !important; }' })
  await page.waitForTimeout(400)
}

/**
 * Full-page capture. Chromium rasterises a full-page capture from scratch and paints images that are
 * still decoding as empty boxes, so one throw-away capture warms the decode cache first.
 */
async function capture(page, name) {
  await page.screenshot({ fullPage: true, animations: 'disabled' })
  await page.waitForTimeout(500)
  const png = await page.screenshot({ fullPage: true, animations: 'disabled' })
  // Lossless re-compression: identical pixels, far smaller files for photographic pages.
  await sharp(png).png({ compressionLevel: 9, effort: 10 }).toFile(`${OUT}${name}.png`)
  console.log(`captured ${name}`)
}

async function shot(page, path, name) {
  await page.goto(path)
  await settle(page)
  await capture(page, name)
}

async function newContext(browser, { mobile }) {
  const context = await browser.newContext(
    mobile
      ? { baseURL: BASE, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
      : { baseURL: BASE, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  )
  await context.addInitScript(() => {
    window.localStorage.setItem('veloura:mock', JSON.stringify({ speed: 'instant', failRequests: false }))
  })
  return context
}

async function addToBag(page, slug, size) {
  await page.goto(`/products/${slug}`)
  if (size) await page.getByRole('radio', { name: size, exact: true }).locator('xpath=ancestor::label[1]').click()
  await page.getByRole('button', { name: 'Add to bag', exact: true }).click()
  await page.getByRole('button', { name: /added to bag/i }).waitFor()
}

async function fillBag(page) {
  await addToBag(page, 'classic-belted-trench', 'M')
  await addToBag(page, 'cloud-rib-jumper', 'S')
  await addToBag(page, 'tan-leather-tote')
}

async function applyPromo(page) {
  await page.goto('/cart')
  await page.getByRole('textbox', { name: 'Promo code' }).fill('WELCOME10')
  await page.getByRole('button', { name: 'Apply' }).click()
  await page.getByRole('button', { name: 'Remove promo code WELCOME10' }).waitFor()
}

async function checkoutToReview(page) {
  await page.goto('/checkout')
  const email = page.getByRole('textbox', { name: 'Email' })
  if (!(await email.inputValue())) await email.fill(DEMO.email)
  await page.getByRole('button', { name: 'Continue to shipping' }).click()
  await page.getByLabel('First name').fill('Amelia')
  await page.getByLabel('Last name').fill('Hart')
  await page.getByLabel('Address', { exact: true }).fill('48 Mercer Street')
  await page.getByLabel('City').fill('New York')
  await page.getByLabel('State / region').fill('New York')
  await page.getByLabel('Postcode').fill('10013')
  await page.getByRole('combobox', { name: 'Country' }).click()
  await page.getByRole('option', { name: 'United States' }).click()
  await page.getByRole('button', { name: 'Continue to delivery' }).click()
  await page.getByRole('button', { name: 'Continue to payment' }).click()
  await page.getByRole('radio', { name: /credit or debit card/i }).locator('xpath=ancestor::label[1]').click()
  await page.getByLabel('Name on card').fill('Amelia Hart')
  await page.getByLabel('Card number').fill('4242 4242 4242 4242')
  await page.getByLabel('Expiry (MM/YY)').fill('12/39')
  await page.getByLabel('Security code').fill('123')
  await page.getByRole('button', { name: 'Review order' }).click()
  await page.getByText('Visa ending 4242').waitFor()
}

async function desktop(browser) {
  const context = await newContext(browser, { mobile: false })
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await page.goto(BASE)
  const url = (path) => `${BASE}${path}`

  await shot(page, url('/'), 'home-desktop')
  await shot(page, url('/shop?category=knitwear%2Couterwear'), 'shop-desktop')

  await page.goto(url('/products/classic-belted-trench'))
  await page.getByRole('radio', { name: 'M', exact: true }).locator('xpath=ancestor::label[1]').click()
  await settle(page)
  await capture(page, 'product-desktop')

  // Sign in with the demo account through the real form.
  await page.goto(url('/sign-in'))
  await page.getByRole('textbox', { name: 'Email' }).fill(DEMO.email)
  await page.getByLabel('Password').fill(DEMO.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/account$/)

  // Wishlist with a handful of saved pieces.
  await page.goto(url('/shop?category=dresses%2Cbags%2Cfootwear'))
  for (const name of ['Ochre Linen Dress', 'Tan Leather Tote', 'Suede Ankle Boot', 'Saffron Chiffon Maxi', 'Dove Mini Satchel']) {
    await page.getByRole('button', { name: `Add ${name} to wishlist` }).click()
  }
  await shot(page, url('/wishlist'), 'wishlist-desktop')

  await fillBag(page)
  await applyPromo(page)
  await settle(page)
  await capture(page, 'cart-desktop')

  await checkoutToReview(page)
  await settle(page)
  await capture(page, 'checkout-desktop')

  await page.getByRole('button', { name: 'Place order' }).click()
  await page.waitForURL(/\/order-confirmation\//)
  await page.getByRole('heading', { level: 1, name: /thank you/i }).waitFor()
  await settle(page)
  await capture(page, 'order-confirmation-desktop')

  await shot(page, url('/account/orders'), 'account-orders-desktop')
  await context.close()
}

async function mobile(browser) {
  const context = await newContext(browser, { mobile: true })
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  const url = (path) => `${BASE}${path}`
  await page.goto(BASE)

  await shot(page, url('/'), 'home-mobile')
  await shot(page, url('/shop?category=knitwear%2Couterwear'), 'shop-mobile')

  await page.goto(url('/products/classic-belted-trench'))
  await page.getByRole('radio', { name: 'M', exact: true }).locator('xpath=ancestor::label[1]').click()
  await settle(page)
  await capture(page, 'product-mobile')

  await fillBag(page)
  await applyPromo(page)
  await settle(page)
  await capture(page, 'cart-mobile')

  await checkoutToReview(page)
  await settle(page)
  await capture(page, 'checkout-mobile')
  await context.close()
}

try {
  await mkdir(OUT, { recursive: true })
  await waitForServer()
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await desktop(browser)
    await mobile(browser)
  } finally {
    await browser.close()
  }
} finally {
  stopServer()
}
