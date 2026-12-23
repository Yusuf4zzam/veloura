import { DEMO, expect, ignoreExpectedApiErrors, signInAsDemo, test } from './support'

test.describe('demo account', () => {
  test('signs in with the demo credentials, sees the overview and signs out', async ({ page }) => {
    await page.goto('/sign-in')
    await page.getByLabel('Email').fill(DEMO.email)
    await page.getByLabel('Password').fill(DEMO.password)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL(/\/account$/)
    await expect(page.getByRole('heading', { name: /^Hello, / })).toBeVisible()

    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(page).not.toHaveURL(/\/account/)
    await page.goto('/account')
    await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount/)
  })

  test('rejects a wrong password with an inline error', async ({ page, consoleErrors }) => {
    await page.goto('/sign-in')
    await page.getByLabel('Email').fill(DEMO.email)
    await page.getByLabel('Password').fill('wrong-password')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page).toHaveURL(/\/sign-in/)
    ignoreExpectedApiErrors(consoleErrors, 401)
  })

  test('validates the sign-in form before submitting', async ({ page }) => {
    await page.goto('/sign-in')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByText(/valid email/i)).toBeVisible()
  })

  test('registers a new account, which stays signed in across reloads', async ({ page }) => {
    await page.goto('/register')
    await page.getByLabel('First name').fill('Noor')
    await page.getByLabel('Last name').fill('Haddad')
    await page.getByLabel('Email').fill('noor@example.test')
    await page.getByLabel('Password').fill('Demo-password-1')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL(/\/account/)
    await expect(page.getByRole('heading', { name: 'Hello, Noor' })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Hello, Noor' })).toBeVisible()
    await page.goto('/account/orders')
    await expect(page.getByRole('heading', { name: 'No orders yet' })).toBeVisible()
  })

  test('a duplicate email cannot register twice', async ({ page, consoleErrors }) => {
    await page.goto('/register')
    await page.getByLabel('First name').fill('Demo')
    await page.getByLabel('Last name').fill('Again')
    await page.getByLabel('Email').fill(DEMO.email)
    await page.getByLabel('Password').fill('Demo-password-1')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByRole('alert')).toContainText(/already/i)
    ignoreExpectedApiErrors(consoleErrors, 409)
  })

  test('shows seeded order history with details and lets the profile be edited', async ({ page }) => {
    await signInAsDemo(page)

    await page.getByRole('link', { name: 'Orders' }).click()
    await expect(page.getByRole('heading', { name: 'Order history' })).toBeVisible()
    await expect(page.getByText(/\d+ orders?/).first()).toBeVisible()
    await page.getByRole('link', { name: /^View order VL-/ }).first().click()
    await expect(page.getByRole('heading', { level: 2, name: /^Order VL-\d{4}-\d{5}$/ })).toBeVisible()
    await expect(page.getByText('Total').first()).toBeVisible()

    await page.getByRole('link', { name: 'Profile' }).click()
    await page.getByLabel('First name').fill('Demo-Updated')
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('Profile updated')).toBeVisible()
    await page.getByRole('link', { name: 'Overview' }).click()
    await expect(page.getByRole('heading', { name: 'Hello, Demo-Updated' })).toBeVisible()
  })

  test('an order that does not exist shows a not-found message', async ({ page, consoleErrors }) => {
    await signInAsDemo(page)
    await page.goto('/account/orders/ord-nope')
    await expect(page.getByText(/couldn’t find that order/i)).toBeVisible()
    ignoreExpectedApiErrors(consoleErrors, 404)
  })
})
