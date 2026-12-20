import { changeEnding, numberWords } from './numbers'
import { toReading, type Reading } from './reading'

export type CounterId =
  | 'tsu'
  | 'nin'
  | 'yen'
  | 'ko'
  | 'hon'
  | 'mai'
  | 'hai'
  | 'satsu'
  | 'dai'
  | 'hiki'
  | 'kai'
  | 'floor'
  | 'sai'
  | 'jikan'
  | 'kagetsu'

interface CounterRule {
  /** Endings of the number this rule applies to, mapped to their changed form. */
  endings: Record<string, string>
  /** How the counter itself is pronounced after those endings. */
  kana: string
}

export interface Counter {
  id: CounterId
  kanji: string
  kana: string
  romaji: string
  english: string
  /** Largest count that makes sense in practice. */
  max: number
  rules?: CounterRule[]
  /** Counts with a reading of their own. */
  special?: Record<string, string>
}

const ICHI_HACHI_JUU = { いち: 'いっ', はち: 'はっ', じゅう: 'じゅっ' }
const BEFORE_K_OR_H = { ...ICHI_HACHI_JUU, ろく: 'ろっ', ゃく: 'ゃっ' }
/** Endings in ん that voice a following h-sound. よん is not one of them. */
const VOICING = { さん: 'さん', せん: 'せん', ぜん: 'ぜん', まん: 'まん' }

export const COUNTERS: readonly Counter[] = [
  {
    id: 'tsu',
    kanji: 'つ',
    kana: 'つ',
    romaji: 'tsu',
    english: 'general items',
    max: 9,
    special: {
      1: 'ひとつ',
      2: 'ふたつ',
      3: 'みっつ',
      4: 'よっつ',
      5: 'いつつ',
      6: 'むっつ',
      7: 'ななつ',
      8: 'やっつ',
      9: 'ここのつ',
    },
  },
  {
    id: 'nin',
    kanji: '人',
    kana: 'にん',
    romaji: 'nin',
    english: 'people',
    max: 9999,
    rules: [{ endings: { よん: 'よ' }, kana: 'にん' }],
    special: { 1: 'ひとり', 2: 'ふたり' },
  },
  {
    id: 'yen',
    kanji: '円',
    kana: 'えん',
    romaji: 'en',
    english: 'currency',
    max: Infinity,
    rules: [{ endings: { よん: 'よ' }, kana: 'えん' }],
  },
  {
    id: 'ko',
    kanji: '個',
    kana: 'こ',
    romaji: 'ko',
    english: 'small objects',
    max: 9999,
    rules: [{ endings: BEFORE_K_OR_H, kana: 'こ' }],
  },
  {
    id: 'hon',
    kanji: '本',
    kana: 'ほん',
    romaji: 'hon',
    english: 'long objects',
    max: 9999,
    rules: [
      { endings: BEFORE_K_OR_H, kana: 'ぽん' },
      { endings: VOICING, kana: 'ぼん' },
    ],
  },
  { id: 'mai', kanji: '枚', kana: 'まい', romaji: 'mai', english: 'flat objects', max: 9999 },
  {
    id: 'hai',
    kanji: '杯',
    kana: 'はい',
    romaji: 'hai',
    english: 'cups and bowls',
    max: 999,
    rules: [
      { endings: BEFORE_K_OR_H, kana: 'ぱい' },
      { endings: VOICING, kana: 'ばい' },
    ],
  },
  {
    id: 'satsu',
    kanji: '冊',
    kana: 'さつ',
    romaji: 'satsu',
    english: 'books',
    max: 9999,
    rules: [{ endings: ICHI_HACHI_JUU, kana: 'さつ' }],
  },
  {
    id: 'dai',
    kanji: '台',
    kana: 'だい',
    romaji: 'dai',
    english: 'cars, machines',
    max: 9999,
  },
  {
    id: 'hiki',
    kanji: '匹',
    kana: 'ひき',
    romaji: 'hiki',
    english: 'small animals',
    max: 999,
    rules: [
      { endings: BEFORE_K_OR_H, kana: 'ぴき' },
      { endings: VOICING, kana: 'びき' },
    ],
  },
  {
    id: 'kai',
    kanji: '回',
    kana: 'かい',
    romaji: 'kai',
    english: 'times',
    max: 9999,
    rules: [{ endings: BEFORE_K_OR_H, kana: 'かい' }],
  },
  {
    id: 'floor',
    kanji: '階',
    kana: 'かい',
    romaji: 'kai',
    english: 'floors',
    max: 99,
    rules: [
      { endings: BEFORE_K_OR_H, kana: 'かい' },
      { endings: { さん: 'さん' }, kana: 'がい' },
    ],
  },
  {
    id: 'sai',
    kanji: '歳',
    kana: 'さい',
    romaji: 'sai',
    english: 'age',
    max: 120,
    rules: [{ endings: ICHI_HACHI_JUU, kana: 'さい' }],
    special: { 20: 'はたち' },
  },
  {
    id: 'jikan',
    kanji: '時間',
    kana: 'じかん',
    romaji: 'jikan',
    english: 'hours',
    max: 999,
    rules: [{ endings: { よん: 'よ', なな: 'しち', きゅう: 'く' }, kana: 'じかん' }],
  },
  {
    id: 'kagetsu',
    kanji: 'か月',
    kana: 'かげつ',
    romaji: 'kagetsu',
    english: 'months',
    max: 99,
    rules: [{ endings: BEFORE_K_OR_H, kana: 'かげつ' }],
  },
]

export function getCounter(id: CounterId): Counter {
  const counter = COUNTERS.find((c) => c.id === id)
  if (!counter) throw new RangeError(`Unknown counter "${id}"`)
  return counter
}

export function readCounter(count: string, id: CounterId): Reading {
  const counter = getCounter(id)
  if (Number(count) > counter.max) {
    throw new RangeError(`${counter.kanji} is not used for counts above ${counter.max}`)
  }

  const special = counter.special?.[count]
  if (special) return toReading([special])

  const words = numberWords(count)
  const rule = counter.rules?.find(({ endings }) =>
    Object.keys(endings).some((ending) => words.at(-1)!.endsWith(ending)),
  )
  if (!rule) return toReading([...words, counter.kana])

  const changed = changeEnding(words, rule.endings)
  // Words that change together are pronounced as one: さんぼん, よえん
  return toReading([...changed.slice(0, -1), changed.at(-1)! + rule.kana])
}
