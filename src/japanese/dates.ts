import { changeEnding, numberWords } from './numbers'
import { toReading, type Reading } from './reading'

export const DATE_COMPONENTS = ['year', 'month', 'day', 'hour', 'minute', 'second'] as const

export type DateComponent = (typeof DATE_COMPONENTS)[number]
export type TimeFormat = '12-hour' | '24-hour'

/** Only the parts being practised are present. Hours are always 0-23. */
export type DateParts = Partial<Record<DateComponent, number>>

const KANJI: Record<DateComponent, string> = {
  year: '年',
  month: '月',
  day: '日',
  hour: '時',
  minute: '分',
  second: '秒',
}

/** Days that don't follow the number + にち pattern. */
const SPECIAL_DAYS: Record<number, string[]> = {
  1: ['ついたち'],
  2: ['ふつか'],
  3: ['みっか'],
  4: ['よっか'],
  5: ['いつか'],
  6: ['むいか'],
  7: ['なのか'],
  8: ['ようか'],
  9: ['ここのか'],
  10: ['とおか'],
  14: ['じゅう', 'よっか'],
  20: ['はつか'],
  24: ['にじゅう', 'よっか'],
}

const readers: Record<DateComponent, (value: number) => string[]> = {
  year: (value) => [...changeEnding(words(value), { よん: 'よ' }), 'ねん'],
  month: (value) => [
    ...changeEnding(words(value), { よん: 'し', なな: 'しち', きゅう: 'く' }),
    'がつ',
  ],
  day: (value) =>
    SPECIAL_DAYS[value] ?? [...changeEnding(words(value), { なな: 'しち', きゅう: 'く' }), 'にち'],
  hour: (value) => [
    ...changeEnding(words(value), { よん: 'よ', なな: 'しち', きゅう: 'く' }),
    'じ',
  ],
  minute: readMinute,
  second: (value) => [...words(value), 'びょう'],
}

function words(value: number): string[] {
  return numberWords(String(value))
}

function readMinute(value: number): string[] {
  const number = words(value)
  const changed = changeEnding(number, {
    いち: 'いっ',
    ろく: 'ろっ',
    はち: 'はっ',
    じゅう: 'じゅっ',
    さん: 'さん',
    よん: 'よん',
  })
  // Every ending listed above turns ふん into ぷん and joins it
  if (changed === number) return [...number, 'ふん']
  return [...changed.slice(0, -1), changed.at(-1)! + 'ぷん']
}

function present(parts: DateParts): [DateComponent, number][] {
  return DATE_COMPONENTS.flatMap((component) => {
    const value = parts[component]
    return value === undefined ? [] : [[component, value] as [DateComponent, number]]
  })
}

/** Japanese 12-hour clock: 午前0時 is midnight and 午後0時 is noon. */
function to12Hour(hour: number) {
  return hour < 12
    ? { kanji: '午前', kana: 'ごぜん', hour }
    : { kanji: '午後', kana: 'ごご', hour: hour - 12 }
}

export function readDate(parts: DateParts, timeFormat: TimeFormat): Reading {
  return toReading(
    present(parts).flatMap(([component, value]) => {
      if (component === 'hour' && timeFormat === '12-hour') {
        const half = to12Hour(value)
        return [half.kana, ...readers.hour(half.hour)]
      }
      return readers[component](value)
    }),
  )
}

export function formatDate(parts: DateParts, timeFormat: TimeFormat): string {
  return present(parts)
    .map(([component, value]) => {
      let prefix = ''
      if (component === 'hour' && timeFormat === '12-hour') {
        const half = to12Hour(value)
        prefix = half.kanji
        value = half.hour
      }
      const text = component === 'year' ? String(value) : String(value).padStart(2, '0')
      return prefix + text + KANJI[component]
    })
    .join('')
}

/** A date range has no holes: choosing year and day also selects month. */
export function fillComponentGaps(selected: readonly DateComponent[]): DateComponent[] {
  const indexes = selected.map((component) => DATE_COMPONENTS.indexOf(component))
  if (indexes.length === 0) return []
  return DATE_COMPONENTS.slice(Math.min(...indexes), Math.max(...indexes) + 1)
}
