import { toReading, type Reading } from './reading'

export type NumberFormat = 'jpn' | 'fours' | 'west' | 'none'

/** Numbers are handled as digit strings: 16 digits don't fit exactly in a JS number. */
export const MAX_DIGITS = 16

const ONES = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']
const TENS = ONES.map((one, digit) => (digit === 0 ? '' : digit === 1 ? 'じゅう' : one + 'じゅう'))
const HUNDREDS = [
  '',
  'ひゃく',
  'にひゃく',
  'さんびゃく',
  'よんひゃく',
  'ごひゃく',
  'ろっぴゃく',
  'ななひゃく',
  'はっぴゃく',
  'きゅうひゃく',
]
const THOUSANDS = [
  '',
  'せん',
  'にせん',
  'さんぜん',
  'よんせん',
  'ごせん',
  'ろくせん',
  'ななせん',
  'はっせん',
  'きゅうせん',
]
const UNITS = [
  { kanji: '', kana: '' },
  { kanji: '万', kana: 'まん' },
  { kanji: '億', kana: 'おく' },
  { kanji: '兆', kana: 'ちょう' },
]

/** Replaces the last word's ending using the first matching rule, e.g. いち → いっ. */
export function changeEnding(words: string[], rules: Record<string, string>): string[] {
  const last = words.at(-1) ?? ''
  const ending = Object.keys(rules).find((key) => last.endsWith(key))
  if (ending === undefined) return words
  return [...words.slice(0, -1), last.slice(0, -ending.length) + rules[ending]]
}

/** Splits digits into groups of four from the right, most significant first. */
function chunk(digits: string): string[] {
  return digits.match(/\d{1,4}(?=(\d{4})*$)/g) ?? []
}

function readChunk(value: number): string[] {
  return [
    THOUSANDS[Math.floor(value / 1000)]!,
    HUNDREDS[Math.floor(value / 100) % 10]!,
    TENS[Math.floor(value / 10) % 10]!,
    ONES[value % 10]!,
  ].filter(Boolean)
}

/** Kana words of a number, e.g. "14" → ["じゅう", "よん"]. */
export function numberWords(digits: string): string[] {
  if (!/^\d+$/.test(digits) || digits.length > MAX_DIGITS) {
    throw new RangeError(`Cannot read "${digits}" as a number of up to ${MAX_DIGITS} digits`)
  }
  if (/^0+$/.test(digits)) return ['れい']

  const chunks = chunk(digits)
  return chunks.flatMap((group, index) => {
    const value = Number(group)
    const unit = UNITS[chunks.length - 1 - index]!
    if (value === 0) return []
    if (!unit.kana) return readChunk(value)

    let words = value === 1000 ? ['いっせん'] : readChunk(value)
    if (unit.kanji === '兆') {
      words = changeEnding(words, { いち: 'いっ', はち: 'はっ', じゅう: 'じゅっ' })
    }
    return [...words, unit.kana]
  })
}

export function readNumber(digits: string): Reading {
  return toReading(numberWords(digits))
}

export function formatNumber(digits: string, format: NumberFormat): string {
  switch (format) {
    case 'jpn': {
      const chunks = chunk(digits)
      const text = chunks
        .map((group, i) =>
          Number(group) ? Number(group) + UNITS[chunks.length - 1 - i]!.kanji : '',
        )
        .join('')
      return text || '0'
    }
    case 'fours':
      return chunk(digits).join(' ')
    case 'west':
      return digits.replace(/\B(?=(\d{3})+$)/g, ',')
    case 'none':
      return digits
  }
}
