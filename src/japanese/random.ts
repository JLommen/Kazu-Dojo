import { getCounter, type CounterId } from './counters'
import { MAX_DIGITS } from './numbers'
import type { DateComponent, DateParts } from './dates'

export type DigitRange = [min: number, max: number]

const MIN_YEAR = 1700
const MAX_YEAR = 2199

/** Random whole number, both ends included. */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function pickRandom<T>(items: readonly T[]): T {
  const item = items[randomInt(0, items.length - 1)]
  if (item === undefined) throw new RangeError('Cannot pick from an empty list')
  return item
}

/** Random number as a digit string, so that 16-digit numbers stay exact. */
export function randomDigits([min, max]: DigitRange): string {
  const length = randomInt(min, max)
  let digits = String(randomInt(1, 9))
  while (digits.length < length) digits += randomInt(0, 9)
  return digits
}

/** Random count within the digit range, limited to what the counter is used for. */
export function randomCount(id: CounterId, [min, max]: DigitRange): string {
  const limit = getCounter(id).max
  if (limit === Infinity) return randomDigits([min, max])

  const limitDigits = String(limit).length
  const length = randomInt(Math.min(min, limitDigits), Math.min(max, limitDigits, MAX_DIGITS))
  return String(randomInt(10 ** (length - 1), Math.min(10 ** length - 1, limit)))
}

/** Random value for each component. The day always exists in the month and year, if those are used. */
export function randomDateParts(components: readonly DateComponent[]): DateParts {
  const has = (component: DateComponent) => components.includes(component)
  const parts: DateParts = {}

  if (has('year')) parts.year = randomInt(MIN_YEAR, MAX_YEAR)
  if (has('month')) parts.month = randomInt(1, 12)
  if (has('day')) parts.day = randomInt(1, daysInMonth(parts.month, parts.year))
  if (has('hour')) parts.hour = randomInt(0, 23)
  // 0 is left out: 零分 and 零秒 aren't said in practice
  if (has('minute')) parts.minute = randomInt(1, 59)
  if (has('second')) parts.second = randomInt(1, 59)
  return parts
}

/** Without a month or year, assumes the longest possibility. */
function daysInMonth(month = 1, leapYear = 2000): number {
  return new Date(leapYear, month, 0).getDate()
}
