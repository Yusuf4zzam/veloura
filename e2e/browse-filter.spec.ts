import { expect, pickOption, test } from './support'

test.describe('browsing, filtering and sorting', () => {
  test('home page leads into the shop and a product', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Considered')
    await expect(page.getByRole('heading', { name: 'New arrivals' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Best sellers' })).toBeVisible()

    await page.getByRole('link', { name: 'Shop new arrivals' }).click()
    await expect(page).toHaveURL(/\/shop\?collection=new-arrivals/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    await page.getByRole('link', { name: /classic belted trench/i }).first().click()
    await expect(page).toHaveURL(/\/products\/classic-belted-trench/)
    await expect(page.getByRole('heading', { level: 1, name: 'Classic Belted Trench' })).toBeVisible()
  })

  test('category navigation narrows the grid and updates the count', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.getByRole('status').filter({ hasText: /products/ })).toHaveText('40 products')

    await page.getByRole('navigation', { name: 'Categories' }).getByRole('link', { name: 'Knitwear' }).click()
    await expect(page).toHaveURL(/category=knitwear/)
    await expect(page.getByRole('status').filter({ hasText: /products/ })).toHaveText('6 products')
    await expect(page.getByRole('heading', { level: 1, name: 'Knitwear' })).toBeVisible()
  })

  test('filters are reflected in the URL, shown as chips and can be cleared', async ({ page }) => {
    await page.goto('/shop')
    const sidebar = page.getByRole('complementary', { name: 'Filters' })

    await sidebar.getByRole('checkbox', { name: /outerwear/i }).click()
    await expect(page).toHaveURL(/category=outerwear/)
    await sidebar.getByRole('button', { name: 'M', exact: true }).click()
    await expect(page).toHaveURL(/size=M/)
    await sidebar.getByLabel('In stock only').click()
    await expect(page).toHaveURL(/stock=in/)

    const chips = page.getByRole('region', { name: 'Active filters' })
    await expect(chips.getByRole('button', { name: 'Remove filter: Outerwear' })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: /product/ })).not.toHaveText('40 products')

    await chips.getByRole('button', { name: 'Remove filter: Outerwear' }).click()
    await expect(page).not.toHaveURL(/category=/)

    await chips.getByRole('button', { name: 'Clear all' }).click()
    await expect(page).toHaveURL(/\/shop$/)
    await expect(page.getByRole('status').filter({ hasText: /products/ })).toHaveText('40 products')
  })

  test('filter state survives a reload and the back button', async ({ page }) => {
    await page.goto('/shop?category=bags&color=Black&sort=price-asc')
    await expect(page.getByRole('region', { name: 'Active filters' })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('region', { name: 'Active filters' })).toBeVisible()
    await expect(page.getByRole('combobox', { name: 'Sort products' })).toHaveText('Price: low to high')

    // "Clear all" removes filters but keeps the chosen sort order.
    await page.getByRole('region', { name: 'Active filters' }).getByRole('button', { name: 'Clear all' }).click()
    await expect(page).toHaveURL(/\/shop\?sort=price-asc$/)
    await page.goBack()
    await expect(page).toHaveURL(/category=bags/)
  })

  test('sorting by price orders the first products correctly', async ({ page }) => {
    await page.goto('/shop')
    const prices = async () => {
      const text = await page.locator('main article').evaluateAll((cards) => cards.map((card) => card.textContent ?? ''))
      return text.map((t) => Number(/\$([\d,]+(?:\.\d{2})?)/.exec(t)?.[1]?.replace(',', ''))).filter((n) => !Number.isNaN(n))
    }

    await pickOption(page, 'Sort products', 'Price: low to high')
    await expect(page).toHaveURL(/sort=price-asc/)
    await expect.poll(async () => (await prices())[0]).toBe(78)
    const ascending = await prices()
    expect(ascending).toEqual([...ascending].sort((a, b) => a - b))

    await pickOption(page, 'Sort products', 'Price: high to low')
    await expect.poll(async () => (await prices())[0]).toBe(520)
  })

  test('paginates the full catalogue', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.getByRole('navigation', { name: 'Pagination' })).toBeVisible()
    await page.getByRole('navigation', { name: 'Pagination' }).getByRole('link', { name: 'Page 2' }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(page.getByRole('navigation', { name: 'Pagination' }).getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
  })

  test('shows an empty state with a way out when nothing matches', async ({ page }) => {
    await page.goto('/shop?category=bags&size=XS&stock=in&color=Navy')
    await expect(page.getByRole('heading', { name: /no pieces match/i })).toBeVisible()
    await page.getByRole('button', { name: /clear/i }).first().click()
    await expect(page.getByRole('status').filter({ hasText: /products/ })).toHaveText('40 products')
  })
})
