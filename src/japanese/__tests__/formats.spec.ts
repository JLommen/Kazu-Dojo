import { describe, expect, test } from 'vitest'
import { fillComponentGaps, formatDate } from '../dates'
import { formatNumber } from '../numbers'
import { kanaToRomaji } from '../reading'

describe('number formats', () => {
  test.each([
    ['1234567', '123万4567', '123 4567', '1,234,567'],
    ['10045', '1万45', '1 0045', '10,045'],
    ['100000000', '1億', '1 0000 0000', '100,000,000'],
    ['9999999999999999', '9999兆9999億9999万9999', '9999 9999 9999 9999', '9,999,999,999,999,999'],
  ])('%s', (digits, jpn, fours, west) => {
    expect(formatNumber(digits, 'jpn')).toBe(jpn)
    expect(formatNumber(digits, 'fours')).toBe(fours)
    expect(formatNumber(digits, 'west')).toBe(west)
    expect(formatNumber(digits, 'none')).toBe(digits)
  })
})

describe('date formats', () => {
  test('24-hour and 12-hour clock', () => {
    const parts = { year: 2024, month: 2, day: 5, hour: 14, minute: 5 }
    expect(formatDate(parts, '24-hour')).toBe('2024年02月05日14時05分')
    expect(formatDate(parts, '12-hour')).toBe('2024年02月05日午後02時05分')
    expect(formatDate({ hour: 0 }, '12-hour')).toBe('午前00時')
  })

  test('gaps between components are filled in', () => {
    expect(fillComponentGaps(['minute', 'day'])).toEqual(['day', 'hour', 'minute'])
    expect(fillComponentGaps(['year'])).toEqual(['year'])
    expect(fillComponentGaps([])).toEqual([])
  })
})

test('unknown kana is an error, not silently dropped', () => {
  expect(() => kanaToRomaji('ゔ')).toThrow('No romaji')
})
