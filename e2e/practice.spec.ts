import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Start with the about box minimised so it doesn't cover the page
  await page.addInitScript(() => localStorage.setItem('kazu-dojo-about-minimized', 'true'))
  await page.goto('/')
})

test('reveals the reading of a number', async ({ page }) => {
  await expect(page.locator('h1')).toHaveText('Kazu Dojo')
  await page.getByRole('button', { name: 'Reveal Reading' }).click()
  await expect(page.getByRole('button', { name: 'Play Audio' })).toBeVisible()
})

test('switches to dates and reveals a reading', async ({ page }) => {
  await page.getByRole('button', { name: 'Dates' }).click()
  await expect(page.getByRole('heading', { level: 2 })).toContainText('Dates')
  await page.getByRole('button', { name: 'Reveal Reading' }).click()
  await expect(page.getByText(/ねん/)).toBeVisible()
})
