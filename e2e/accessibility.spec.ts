import { AxeBuilder } from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

async function problems(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(' | ')}`)
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } })

    for (const hash of ['#numbers', '#dates']) {
      test(`${hash} has no accessibility problems`, async ({ page }) => {
        await page.goto(`/${hash}`)
        await expect(page.getByTestId('display')).toBeVisible()
        expect(await problems(page)).toEqual([])
        await page.getByRole('button', { name: 'Show reading' }).click()
        expect(await problems(page)).toEqual([])
      })
    }

    test('help has no accessibility problems', async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Help' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      expect(await problems(page)).toEqual([])
    })
  })
}

test.describe('at 320 pixels wide, or 400% zoom', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  for (const format of ['jpn', 'none']) {
    test(`a 16-digit number in "${format}" format fits`, async ({ page }) => {
      await page.addInitScript(
        (saved) => localStorage.setItem('kazu-dojo-settings', saved),
        JSON.stringify({ number: { digitRange: [16, 16], format } }),
      )
      await page.goto('/')
      await page.getByRole('button', { name: 'Show reading' }).click()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBe(0)
    })
  }
})
