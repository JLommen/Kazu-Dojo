import { getCounter, type CounterId } from './counters'
import type { DateParts, TimeFormat } from './dates'

/**
 * What there is to learn in an item, as keys such as "hon:3" (本 after a 3) or "hour:4". Items that
 * share a key are read by the same rule, so someone who missed 3本 can practice with 13本.
 */
export type Pattern = string

/** The parts of a number with an irregular reading, such as 300 さんびゃく and 8000 はっせん. */
function irregularParts(digits: string): Pattern[] {
  const patterns = new Set<Pattern>()
  const chunks = digits.match(/\d{1,4}(?=(\d{4})*$)/g) ?? []

  chunks.forEach((chunk, index) => {
    const [thousands, hundreds] = chunk.padStart(4, '0')
    if ('38'.includes(thousands!)) patterns.add(`${thousands}000`)
    if ('368'.includes(hundreds!)) patterns.add(`${hundreds}00`)

    const unitsAbove = chunks.length - 1 - index
    if (unitsAbove > 0 && chunk === '1000') patterns.add('1000万')
    if (unitsAbove === 3 && /([18]|[1-9]0)$/.test(chunk)) patterns.add('兆')
  })
  return [...patterns]
}

export function numberPatterns(digits: string): Pattern[] {
  return [...irregularParts(digits), `digits:${digits.length}`]
}

export function counterPatterns(count: string, id: CounterId): Pattern[] {
  if (getCounter(id).special?.[count]) return [`${id}:=${count}`]
  // The counter follows the last digit that is pronounced: 3 in 13, 10 in 20, 100 in 300
  const [, digit, zeros] = count.match(/([1-9])(0*)$/)!
  const ending = zeros ? `1${zeros}` : digit
  return [`${id}:${ending}`, ...irregularParts(count)]
}

export function datePatterns(parts: DateParts, timeFormat: TimeFormat): Pattern[] {
  const { year, month, day, hour, minute, second } = parts
  const patterns: Pattern[] = []

  if (year !== undefined) {
    patterns.push(...irregularParts(String(year)), year % 10 === 4 ? 'year:4' : 'year')
  }
  if (month !== undefined) patterns.push(`month:${month}`)
  if (day !== undefined) patterns.push(`day:${day}`)
  if (hour !== undefined) patterns.push(`hour:${timeFormat === '12-hour' ? hour % 12 : hour}`)
  if (minute !== undefined) patterns.push(`minute:${minute % 10}`)
  if (second !== undefined) patterns.push('second')
  return patterns
}
