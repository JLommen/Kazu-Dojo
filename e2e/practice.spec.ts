import { test, expect, type Page } from '@playwright/test'

const display = (page: Page) => page.getByTestId('display')
const reading = (page: Page) => page.getByTestId('reading')
const showReading = (page: Page) => page.getByRole('button', { name: 'Show reading' })
const next = (page: Page) => page.getByRole('button', { name: 'Next' })

async function open(page: Page, hash: '#numbers' | '#dates', settings: object = {}) {
  await page.addInitScript((saved) => {
    if (!localStorage.length) localStorage.setItem('kazu-dojo-settings', saved)
  }, JSON.stringify(settings))
  await page.goto(`/${hash}`)
  await expect(display(page)).toBeVisible()
}

test('shows the reading of a number and moves on to the next', async ({ page }) => {
  await open(page, '#numbers', { number: { digitRange: [8, 8] } })
  const first = await display(page).textContent()
  await expect(reading(page)).toBeHidden()

  await showReading(page).click()
  await expect(reading(page)).toContainText('まん')

  await next(page).click()
  await expect(reading(page)).toBeHidden()
  await expect(display(page)).not.toHaveText(first!)
})

test('changing how a number is written keeps the number', async ({ page }) => {
  await open(page, '#numbers', { number: { digitRange: [7, 7], format: 'none' } })
  const digits = (await display(page).textContent())!
  await page.getByRole('radio', { name: /Western/ }).check()
  await expect(display(page)).toHaveText(Number(digits).toLocaleString('en-US'))
})

test('changing what is practiced shows a new item right away', async ({ page }) => {
  await open(page, '#numbers', { number: { format: 'none' } })
  await page.getByLabel('From').selectOption('16 digits')
  await expect(page.getByLabel('To', { exact: true })).toHaveValue('16')
  await expect(display(page)).toHaveText(/^\d{16}$/)

  await page.getByLabel('To', { exact: true }).selectOption('2 digits')
  await expect(page.getByLabel('From')).toHaveValue('2')
  await expect(display(page)).toHaveText(/^\d{2}$/)

  await page.getByRole('checkbox', { name: /hon/ }).check()
  await expect(display(page)).toHaveText(/^\d{2}本$/)
})

test('a 12-hour time is read the way it is shown', async ({ page }) => {
  await open(page, '#dates', { date: { components: ['hour'], timeFormat: '12-hour' } })
  await showReading(page).click()
  const isMorning = (await display(page).textContent())!.includes('午前')
  await expect(reading(page)).toContainText(isMorning ? 'ごぜん' : 'ごご')
})

test('pages can be linked to and the back button works', async ({ page }) => {
  await open(page, '#numbers')
  await page.getByRole('link', { name: 'Dates & times' }).click()
  await expect(page).toHaveTitle(/Dates & times/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('date')
  await page.goBack()
  await expect(page).toHaveTitle(/Numbers/)
})

test.describe('keyboard', () => {
  test('space shows the reading and moves on, also after clicking an option', async ({ page }) => {
    await open(page, '#numbers')
    const option = page.getByRole('checkbox', { name: /hon/ })
    await option.click()

    await page.keyboard.press('Space')
    await expect(reading(page)).toBeVisible()
    await page.keyboard.press('Space')
    await expect(reading(page)).toBeHidden()
    await expect(option).toBeChecked()
  })

  test('space operates the focused control when navigating by keyboard', async ({ page }) => {
    await open(page, '#numbers')
    const option = page.getByRole('checkbox', { name: /hon/ })
    await page.keyboard.press('Tab')
    await option.focus()
    await page.keyboard.press('Space')
    await expect(option).toBeChecked()
    await expect(reading(page)).toBeHidden()
  })

  test('the main button keeps focus between steps', async ({ page }) => {
    await open(page, '#numbers')
    await page.keyboard.press('Tab')
    await showReading(page).focus()
    await page.keyboard.press('Space')
    await expect(next(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(showReading(page)).toBeFocused()
  })

  test('space works after switching pages by keyboard, shift+space does nothing', async ({
    page,
  }) => {
    await open(page, '#numbers')
    await page.keyboard.press('Tab')
    await page.getByRole('link', { name: 'Dates & times' }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveTitle(/Dates & times/)
    await page.keyboard.press('Shift+Space')
    await expect(reading(page)).toBeHidden()
    await page.keyboard.press('Space')
    await expect(reading(page)).toBeVisible()
  })

  test('L and Z listen, except while choosing from a list by keyboard', async ({ page }) => {
    let requests = 0
    await page.route('/api/tts', (route) => {
      requests++
      return route.fulfill({ status: 500 })
    })
    await open(page, '#numbers')
    await page.keyboard.press('l')
    await expect.poll(() => requests).toBe(1)
    await page.keyboard.press('z')
    await expect.poll(() => requests).toBe(2)

    await page.keyboard.press('Tab')
    await page.getByLabel('From').focus()
    await page.keyboard.press('l')
    await page.getByRole('link', { name: 'Numbers' }).focus()
    await page.keyboard.press('l')
    await expect.poll(() => requests).toBe(3)
  })

  test('? opens help', async ({ page }) => {
    await open(page, '#numbers')
    await page.keyboard.press('?')
    await expect(page.getByRole('dialog', { name: 'How it works' })).toBeVisible()
  })

  test('shortcuts pause while help is open and can be turned off', async ({ page }) => {
    await open(page, '#numbers')
    const help = page.getByRole('button', { name: 'Help' })
    await help.click()
    const dialog = page.getByRole('dialog', { name: 'How it works' })
    await dialog.getByRole('heading', { name: 'How it works' }).click()
    await page.keyboard.press('Space')
    await expect(reading(page)).toBeHidden()
    await dialog.getByText('Use keyboard shortcuts').click()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(help).toBeFocused()

    await page.getByRole('heading', { level: 1 }).click()
    await page.keyboard.press('Space')
    await expect(reading(page)).toBeHidden()
  })
})

test('settings survive a reload', async ({ page }) => {
  await open(page, '#numbers')
  await page.getByRole('checkbox', { name: 'Romaji' }).uncheck()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Romaji' })).not.toBeChecked()
})

test('falls back to the browser voice without the speech server', async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = []
    Object.assign(window, { spoken })
    speechSynthesis.speak = (utterance) => void spoken.push(utterance.text)
  })
  await page.route('/api/tts', (route) => route.fulfill({ status: 500 }))
  await open(page, '#numbers')
  await page.getByRole('button', { name: 'Listen' }).click()
  await showReading(page).click()
  const kana = await reading(page).locator('p').first().textContent()
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { spoken: string[] }).spoken))
    .toEqual([kana])
})
