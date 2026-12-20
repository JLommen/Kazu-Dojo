import { describe, expect, test } from 'vitest'
import { counterPatterns } from '@/japanese/patterns'
import { randomCount } from '@/japanese/random'
import { pickItem } from '../pickItem'

const generate = () => randomCount('hon', [1, 2])
const format = (count: string) => count
const patternsOf = (count: string) => counterPatterns(count, 'hon')

/** Share of picked items that are read like 3本. */
function shareOfThrees(options: { missed: string[]; previous?: string }) {
  const picks = Array.from({ length: 2000 }, () =>
    pickItem({ generate, format, patternsOf, ...options }),
  )
  return picks.filter((count) => patternsOf(count).includes('hon:3')).length / picks.length
}

describe('pickItem', () => {
  test('missed patterns come back about half of the time', () => {
    expect(shareOfThrees({ missed: [] })).toBeLessThan(0.2)
    const share = shareOfThrees({ missed: ['hon:3'] })
    expect(share).toBeGreaterThan(0.45)
    expect(share).toBeLessThan(0.65)
  })

  test('but not right after they were shown', () => {
    expect(shareOfThrees({ missed: ['hon:3'], previous: '13' })).toBeLessThan(0.2)
  })

  test('the same item never comes twice in a row', () => {
    const twoItems = () => (Math.random() < 0.5 ? '3' : '4')
    for (let i = 0; i < 500; i++) {
      const options = { generate: twoItems, format, patternsOf, missed: ['hon:3', 'hon:4'] }
      expect(pickItem({ ...options, previous: '3' })).toBe('4')
    }
  })

  test('patterns outside the current settings are skipped', () => {
    expect(generate()).toMatch(/^\d+$/)
    expect(pickItem({ generate, format, patternsOf, missed: ['month:9'] })).toMatch(/^\d{1,2}$/)
  })
})
