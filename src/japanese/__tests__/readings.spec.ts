import { describe, expect, test } from 'vitest'
import { readNumber } from '../numbers'
import { readCounter, type CounterId } from '../counters'
import { readDate, type DateParts } from '../dates'

// Hand-checked readings. Spaces separate words: they show up in the romaji, not in the kana.

describe('numbers', () => {
  test.each([
    ['1', 'いち', 'ichi'],
    ['4', 'よん', 'yon'],
    ['7', 'なな', 'nana'],
    ['9', 'きゅう', 'kyuu'],
    ['10', 'じゅう', 'juu'],
    ['14', 'じゅう よん', 'juu yon'],
    ['20', 'にじゅう', 'nijuu'],
    ['100', 'ひゃく', 'hyaku'],
    ['300', 'さんびゃく', 'sanbyaku'],
    ['600', 'ろっぴゃく', 'roppyaku'],
    ['800', 'はっぴゃく', 'happyaku'],
    ['1000', 'せん', 'sen'],
    ['3000', 'さんぜん', 'sanzen'],
    ['8000', 'はっせん', 'hassen'],
    ['1600', 'せん ろっぴゃく', 'sen roppyaku'],
    ['10000', 'いち まん', 'ichi man'],
    ['10045', 'いち まん よんじゅう ご', 'ichi man yonjuu go'],
    ['100000', 'じゅう まん', 'juu man'],
    ['10000000', 'いっせん まん', 'issen man'],
    ['11000000', 'せん ひゃく まん', 'sen hyaku man'],
    ['100000000', 'いち おく', 'ichi oku'],
    ['100000000000', 'いっせん おく', 'issen oku'],
    ['1000000000000', 'いっ ちょう', 'itchou'],
    ['2000000000000', 'に ちょう', 'ni chou'],
    ['8000000000000', 'はっ ちょう', 'hatchou'],
    ['10000000000000', 'じゅっ ちょう', 'jutchou'],
    ['11000000000000', 'じゅう いっ ちょう', 'juu itchou'],
    ['20000000000000', 'にじゅっ ちょう', 'nijutchou'],
    ['100000000000000', 'ひゃく ちょう', 'hyaku chou'],
    [
      '1234567890123456',
      'せん にひゃく さんじゅう よん ちょう ごせん ろっぴゃく ななじゅう はち おく きゅうせん じゅう に まん さんぜん よんひゃく ごじゅう ろく',
      'sen nihyaku sanjuu yon chou gosen roppyaku nanajuu hachi oku kyuusen juu ni man sanzen yonhyaku gojuu roku',
    ],
  ])('%s', (digits, kana, romaji) => {
    expect(readNumber(digits)).toMatchObject({ kana: kana.replace(/ /g, ''), romaji })
  })

  test('the largest 16-digit number keeps every digit', () => {
    const chunk = 'きゅうせんきゅうひゃくきゅうじゅうきゅう'
    expect(readNumber('9999999999999999').kana).toBe(
      `${chunk}ちょう${chunk}おく${chunk}まん${chunk}`,
    )
  })

  test.each(['', 'abc', '-1', '1.5', '10000000000000000'])('rejects %j', (input) => {
    expect(() => readNumber(input)).toThrow(RangeError)
  })
})

describe('counters', () => {
  const expected: Record<CounterId, Record<number, string>> = {
    hon: {
      1: 'いっぽん',
      2: 'にほん',
      3: 'さんぼん',
      4: 'よんほん',
      5: 'ごほん',
      6: 'ろっぽん',
      7: 'ななほん',
      8: 'はっぽん',
      9: 'きゅうほん',
      10: 'じゅっぽん',
      11: 'じゅういっぽん',
      13: 'じゅうさんぼん',
      20: 'にじゅっぽん',
      100: 'ひゃっぽん',
      300: 'さんびゃっぽん',
      1000: 'せんぼん',
      3000: 'さんぜんぼん',
    },
    nin: {
      1: 'ひとり',
      2: 'ふたり',
      3: 'さんにん',
      4: 'よにん',
      7: 'ななにん',
      9: 'きゅうにん',
      10: 'じゅうにん',
      11: 'じゅういちにん',
      12: 'じゅうににん',
      14: 'じゅうよにん',
      40: 'よんじゅうにん',
      100: 'ひゃくにん',
      1000: 'せんにん',
    },
    kai: {
      1: 'いっかい',
      2: 'にかい',
      3: 'さんかい',
      6: 'ろっかい',
      8: 'はっかい',
      10: 'じゅっかい',
      100: 'ひゃっかい',
    },
    floor: {
      1: 'いっかい',
      3: 'さんがい',
      4: 'よんかい',
      6: 'ろっかい',
      8: 'はっかい',
      10: 'じゅっかい',
      13: 'じゅうさんがい',
    },
    hai: {
      1: 'いっぱい',
      2: 'にはい',
      3: 'さんばい',
      4: 'よんはい',
      6: 'ろっぱい',
      8: 'はっぱい',
      10: 'じゅっぱい',
      100: 'ひゃっぱい',
    },
    dai: { 1: 'いちだい', 3: 'さんだい', 8: 'はちだい', 10: 'じゅうだい' },
    jikan: {
      1: 'いちじかん',
      4: 'よじかん',
      7: 'しちじかん',
      9: 'くじかん',
      10: 'じゅうじかん',
      14: 'じゅうよじかん',
      24: 'にじゅうよじかん',
      70: 'ななじゅうじかん',
    },
    kagetsu: {
      1: 'いっかげつ',
      3: 'さんかげつ',
      4: 'よんかげつ',
      6: 'ろっかげつ',
      7: 'ななかげつ',
      8: 'はっかげつ',
      10: 'じゅっかげつ',
      12: 'じゅうにかげつ',
    },
    mai: { 1: 'いちまい', 4: 'よんまい', 8: 'はちまい', 10: 'じゅうまい', 100: 'ひゃくまい' },
    tsu: {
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
    ko: {
      1: 'いっこ',
      2: 'にこ',
      3: 'さんこ',
      6: 'ろっこ',
      8: 'はっこ',
      10: 'じゅっこ',
      20: 'にじゅっこ',
      100: 'ひゃっこ',
    },
    hiki: {
      1: 'いっぴき',
      2: 'にひき',
      3: 'さんびき',
      4: 'よんひき',
      6: 'ろっぴき',
      8: 'はっぴき',
      10: 'じゅっぴき',
      100: 'ひゃっぴき',
    },
    sai: {
      1: 'いっさい',
      3: 'さんさい',
      8: 'はっさい',
      10: 'じゅっさい',
      18: 'じゅうはっさい',
      20: 'はたち',
      21: 'にじゅういっさい',
      30: 'さんじゅっさい',
      100: 'ひゃくさい',
      120: 'ひゃくにじゅっさい',
    },
    satsu: {
      1: 'いっさつ',
      3: 'さんさつ',
      6: 'ろくさつ',
      8: 'はっさつ',
      10: 'じゅっさつ',
      20: 'にじゅっさつ',
      100: 'ひゃくさつ',
      1000: 'せんさつ',
    },
    yen: {
      1: 'いちえん',
      4: 'よえん',
      9: 'きゅうえん',
      10: 'じゅうえん',
      14: 'じゅうよえん',
      40: 'よんじゅうえん',
      100: 'ひゃくえん',
      1000: 'せんえん',
      10000: 'いちまんえん',
    },
  }

  for (const [id, readings] of Object.entries(expected)) {
    test.each(Object.entries(readings))(`${id} %s`, (count, kana) => {
      expect(readCounter(count, id as CounterId).kana).toBe(kana)
    })
  }

  test('romaji follows the sound changes', () => {
    expect(readCounter('1', 'hon').romaji).toBe('ippon')
    expect(readCounter('21', 'satsu').romaji).toBe('nijuu issatsu')
    expect(readCounter('5', 'mai').romaji).toBe('go mai')
    expect(readCounter('3', 'yen').romaji).toBe('san en')
    expect(readCounter('3', 'tsu').romaji).toBe('mittsu')
  })

  test('rejects counts the counter is not used for', () => {
    expect(() => readCounter('11', 'tsu')).toThrow(RangeError)
  })
})

describe('dates', () => {
  const kana = (parts: DateParts) => readDate(parts, '24-hour').kana

  test.each([
    [1900, 'せんきゅうひゃくねん'],
    [1994, 'せんきゅうひゃくきゅうじゅうよねん'],
    [2014, 'にせんじゅうよねん'],
    [2024, 'にせんにじゅうよねん'],
    [2040, 'にせんよんじゅうねん'],
  ])('year %i', (year, expected) => {
    expect(kana({ year })).toBe(expected)
  })

  test('months', () => {
    expect(Array.from({ length: 12 }, (_, i) => kana({ month: i + 1 }))).toEqual([
      'いちがつ',
      'にがつ',
      'さんがつ',
      'しがつ',
      'ごがつ',
      'ろくがつ',
      'しちがつ',
      'はちがつ',
      'くがつ',
      'じゅうがつ',
      'じゅういちがつ',
      'じゅうにがつ',
    ])
  })

  test('days', () => {
    expect(Array.from({ length: 31 }, (_, i) => kana({ day: i + 1 }))).toEqual([
      'ついたち',
      'ふつか',
      'みっか',
      'よっか',
      'いつか',
      'むいか',
      'なのか',
      'ようか',
      'ここのか',
      'とおか',
      'じゅういちにち',
      'じゅうににち',
      'じゅうさんにち',
      'じゅうよっか',
      'じゅうごにち',
      'じゅうろくにち',
      'じゅうしちにち',
      'じゅうはちにち',
      'じゅうくにち',
      'はつか',
      'にじゅういちにち',
      'にじゅうににち',
      'にじゅうさんにち',
      'にじゅうよっか',
      'にじゅうごにち',
      'にじゅうろくにち',
      'にじゅうしちにち',
      'にじゅうはちにち',
      'にじゅうくにち',
      'さんじゅうにち',
      'さんじゅういちにち',
    ])
  })

  test('hours', () => {
    expect(Array.from({ length: 24 }, (_, hour) => kana({ hour }))).toEqual([
      'れいじ',
      'いちじ',
      'にじ',
      'さんじ',
      'よじ',
      'ごじ',
      'ろくじ',
      'しちじ',
      'はちじ',
      'くじ',
      'じゅうじ',
      'じゅういちじ',
      'じゅうにじ',
      'じゅうさんじ',
      'じゅうよじ',
      'じゅうごじ',
      'じゅうろくじ',
      'じゅうしちじ',
      'じゅうはちじ',
      'じゅうくじ',
      'にじゅうじ',
      'にじゅういちじ',
      'にじゅうにじ',
      'にじゅうさんじ',
    ])
  })

  test.each([
    [1, 'いっぷん'],
    [2, 'にふん'],
    [3, 'さんぷん'],
    [4, 'よんぷん'],
    [5, 'ごふん'],
    [6, 'ろっぷん'],
    [7, 'ななふん'],
    [8, 'はっぷん'],
    [9, 'きゅうふん'],
    [10, 'じゅっぷん'],
    [14, 'じゅうよんぷん'],
    [20, 'にじゅっぷん'],
    [30, 'さんじゅっぷん'],
    [45, 'よんじゅうごふん'],
  ])('minute %i', (minute, expected) => {
    expect(kana({ minute })).toBe(expected)
  })

  test.each([
    [4, 'よんびょう'],
    [10, 'じゅうびょう'],
    [59, 'ごじゅうきゅうびょう'],
  ])('second %i', (second, expected) => {
    expect(kana({ second })).toBe(expected)
  })

  test.each([
    [0, 'ごぜんれいじ'],
    [9, 'ごぜんくじ'],
    [12, 'ごごれいじ'],
    [14, 'ごごにじ'],
  ])('12-hour clock, hour %i', (hour, expected) => {
    expect(readDate({ hour }, '12-hour').kana).toBe(expected)
  })

  test('romaji of a full date and time', () => {
    const parts = { year: 2024, month: 9, day: 20, hour: 16, minute: 20, second: 5 }
    expect(readDate(parts, '24-hour').romaji).toBe(
      'nisen nijuu yo nen ku gatsu hatsuka juu roku ji nijuppun go byou',
    )
  })
})
