import { describe, expect, test } from 'vitest'
import { COUNTERS, readCounter } from '../counters'
import { DATE_COMPONENTS, readDate } from '../dates'
import { readNumber } from '../numbers'
import { randomCount, randomDateParts, randomDigits } from '../random'

const times = <T>(count: number, make: () => T) => Array.from({ length: count }, make)

describe('random practice items', () => {
  test('digits stay within the range and can always be read', () => {
    for (const digits of times(2000, () => randomDigits([3, 16]))) {
      expect(digits).toMatch(/^[1-9]\d{2,15}$/)
      expect(readNumber(digits).kana).not.toBe('')
    }
  })

  test.each(COUNTERS.map((c) => [c.id, c.max] as const))('%s counts are sensible', (id, max) => {
    for (const count of times(500, () => randomCount(id, [2, 16]))) {
      expect(Number(count)).toBeGreaterThan(0)
      expect(Number(count)).toBeLessThanOrEqual(max)
      expect(count.length).toBeGreaterThanOrEqual(Math.min(2, String(max).length))
      expect(readCounter(count, id).kana).not.toBe('')
    }
  })

  test('dates exist on the calendar and can always be read', () => {
    for (const parts of times(5000, () => randomDateParts(DATE_COMPONENTS))) {
      const date = new Date(parts.year!, parts.month! - 1, parts.day!)
      expect(date.getDate()).toBe(parts.day)
      expect(readDate(parts, '12-hour').kana).not.toBe('')
    }
  })

  test('every month comes up, and only the chosen component is set', () => {
    const all = times(2000, () => randomDateParts(['month']))
    expect(new Set(all.map((parts) => parts.month)).size).toBe(12)
    expect(Object.keys(all[0]!)).toEqual(['month'])
  })
})
