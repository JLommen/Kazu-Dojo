export interface Reading {
  /** The kana split into words, for wrapping long readings between words. */
  words: string[]
  kana: string
  romaji: string
}

// prettier-ignore
const SYLLABLES: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  だ: 'da', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', ん: 'n',
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
}

/** Romanises hiragana. Throws on unknown characters rather than dropping them. */
export function kanaToRomaji(kana: string): string {
  let romaji = ''
  let doubleNext = false

  for (let i = 0; i < kana.length; ) {
    if (kana[i] === 'っ') {
      doubleNext = true
      i++
      continue
    }
    const pair = kana.slice(i, i + 2)
    const key = pair in SYLLABLES ? pair : kana[i]!
    const syllable = SYLLABLES[key]
    if (!syllable) throw new Error(`No romaji for "${key}" in "${kana}"`)

    if (doubleNext) romaji += syllable.startsWith('ch') ? 't' : syllable[0]
    romaji += syllable
    doubleNext = false
    i += key.length
  }
  return romaji
}

/** Builds a reading from kana words. Words are spaced in romaji only. */
export function toReading(words: string[]): Reading {
  // A word ending in っ is pronounced together with the next one (いっ + ちょう = itchou)
  const romaji = words.join(' ').replace(/っ /g, 'っ').split(' ').map(kanaToRomaji).join(' ')
  return { words, kana: words.join(''), romaji }
}
