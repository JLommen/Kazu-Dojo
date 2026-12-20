import { test, expect, type Page } from '@playwright/test'

const display = (page: Page) => page.getByTestId('display')
const reading = (page: Page) => page.getByTestId('reading')

/** Opens the app with saved settings and the about box minimised, so it doesn't cover the page. */
async function open(page: Page, settings: object = {}) {
  await page.addInitScript((saved) => {
    localStorage.setItem('kazu-dojo-about-minimized', 'true')
    localStorage.setItem('kazu-dojo-settings', saved)
  }, JSON.stringify(settings))
  await page.goto('/')
  await expect(display(page)).toBeVisible()
}

test('reveals the reading of a number and moves on to the next', async ({ page }) => {
  await open(page, { number: { digitRange: [8, 8] } })
  await expect(page.locator('h1')).toHaveText('Kazu Dojo')
  const first = await display(page).textContent()

  await page.getByRole('button', { name: 'Reveal Reading' }).click()
  await expect(reading(page)).toContainText('まん')

  await page.getByRole('button', { name: 'Generate Number' }).click()
  await expect(reading(page)).toBeHidden()
  await expect(display(page)).not.toHaveText(first!)
})

test('changing the number format keeps the number', async ({ page }) => {
  await open(page, { number: { digitRange: [7, 7] } })
  await page.getByText('No Grouping').click()
  await expect(display(page)).toHaveText(/^\s*\d{7}\s*$/)
  const digits = (await display(page).textContent())!.trim()
  await page.getByText('Western Grouping').click()
  await expect(display(page)).toHaveText(Number(digits).toLocaleString('en-US'))
})

test('a 12-hour time is read the way it is shown', async ({ page }) => {
  await open(page, { date: { components: ['hour'], timeFormat: '12-hour' } })
  await page.getByRole('button', { name: /^Dates/ }).click()
  await page.getByRole('button', { name: 'Reveal Reading' }).click()
  const isMorning = (await display(page).textContent())!.includes('午前')
  await expect(reading(page)).toContainText(isMorning ? 'ごぜん' : 'ごご')
})

test('changing date settings does not change the reading of the current date', async ({ page }) => {
  await open(page, { date: { components: ['month'] } })
  await page.getByRole('button', { name: /^Dates/ }).click()
  await page.getByText('Hour', { exact: true }).click()
  await expect(display(page)).toHaveText(/^\s*\d\d月\s*$/)
  await page.getByRole('button', { name: 'Reveal Reading' }).click()
  await expect(reading(page).locator('p').first()).toHaveText(/がつ$/)
})

test('the last date component cannot be switched off', async ({ page }) => {
  await open(page, { date: { components: ['day'] } })
  await page.getByRole('button', { name: /^Dates/ }).click()
  await expect(page.getByRole('checkbox', { name: /^Day/ })).toBeDisabled()
})

test.describe('space bar', () => {
  test('reveals and generates, also after clicking an option', async ({ page }) => {
    await open(page)
    const option = page.getByRole('checkbox', { name: /hon/ })
    await page.getByText('本 (hon)').click()
    await expect(option).toBeChecked()

    await page.keyboard.press('Space')
    await expect(reading(page)).toBeVisible()
    await page.keyboard.press('Space')
    await expect(reading(page)).toBeHidden()
    await expect(option).toBeChecked()
  })

  test('operates the focused control when navigating by keyboard', async ({ page }) => {
    await open(page)
    const option = page.getByRole('checkbox', { name: /hon/ })
    await page.keyboard.press('Tab')
    await option.focus()
    await page.keyboard.press('Space')
    await expect(option).toBeChecked()
    await expect(reading(page)).toBeHidden()
  })
})

test('settings survive a reload', async ({ page }) => {
  await page.goto('/')
  await page.getByTitle('Close about box').click()
  await page.getByLabel('Romaji').uncheck()
  await page.reload()
  await expect(page.getByLabel('Romaji')).not.toBeChecked()
  await expect(page.getByRole('button', { name: 'Need Help?' })).toBeVisible()
})

test('falls back to the browser voice without the speech server', async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = []
    Object.assign(window, { spoken })
    speechSynthesis.speak = (utterance) => void spoken.push(utterance.text)
  })
  await page.route('/api/tts', (route) => route.fulfill({ status: 500 }))
  await open(page)
  await page.getByRole('button', { name: 'Reveal Reading' }).click()
  const kana = await reading(page).locator('p').first().textContent()
  await page.keyboard.press('z')
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { spoken: string[] }).spoken))
    .toEqual([kana])
})
