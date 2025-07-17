// ============================================================================
// NUMBER FORMATTING UTILITIES
// ============================================================================

/**
 * Splits a number string into chunks from right to left
 * Used for Japanese number formatting (e.g., "1234567" -> ["1", "234", "567"])
 * @param numStr - The number as a string
 * @param chunkSize - Size of each chunk (default: 4 for Japanese formatting)
 * @returns Array of chunks from right to left
 */
export function chunkNumberRight(numStr: string, chunkSize = 4): string[] {
  const chunks: string[] = []
  let i = numStr.length
  while (i > 0) {
    const start = Math.max(i - chunkSize, 0)
    chunks.push(numStr.slice(start, i))
    i -= chunkSize
  }
  return chunks
}

/**
 * Formats numbers using Japanese number system (万, 億, 兆)
 * Converts numbers like 1234567 to 123万4567
 * @param numStr - Number as string
 * @returns Formatted Japanese number string
 */
export function formatJapanese(numStr: string): string {
  if (!numStr) return ''
  const asInt = parseInt(numStr, 10)
  if (isNaN(asInt) || asInt === 0) return '0'
  numStr = asInt.toString()

  const chunks = chunkNumberRight(numStr, 4)
  const units = ['', '万', '億', '兆'] // Japanese number units
  const parts: string[] = []

  for (let i = 0; i < chunks.length; i++) {
    if (i >= units.length) break
    let c = chunks[i]
    if (c === '0000') continue // Skip empty chunks
    const n = parseInt(c, 10)
    if (n === 0) continue
    const unit = units[i]
    parts.push(n.toString() + unit)
  }

  parts.reverse() // Reverse to get correct order
  return parts.join('') || numStr
}

/**
 * Formats numbers in groups of 4 with spaces
 * Example: "1234567" -> "123 4567"
 * @param numStr - Number as string
 * @returns Space-separated number string
 */
export function formatGroupsOf4(numStr: string): string {
  let s = ''
  let i = numStr.length
  while (i > 0) {
    let start = Math.max(i - 4, 0)
    let chunk = numStr.slice(start, i)
    s = s ? chunk + ' ' + s : chunk
    i -= 4
  }
  return s
}

/**
 * Formats numbers using Western comma separators
 * Example: 1234567 -> "1,234,567"
 * @param numStr - Number as string
 * @returns Western formatted number string
 */
export function formatWestern(numStr: string): string {
  const val = parseInt(numStr, 10)
  if (isNaN(val)) return numStr
  return val.toLocaleString('en-US')
}

/**
 * Returns the number as-is without formatting
 * @param numStr - Number as string
 * @returns Unformatted number string
 */
export function formatNone(numStr: string): string {
  return numStr
}

/**
 * Returns the appropriate formatting function based on format type
 * @param format - Format type: 'jpn', 'fours', 'west', or 'none'
 * @returns Function that formats numbers according to the specified style
 */
export function getFormatFunction(format: 'jpn' | 'fours' | 'west' | 'none') {
  switch (format) {
    case 'jpn':
      return formatJapanese
    case 'fours':
      return formatGroupsOf4
    case 'west':
      return formatWestern
    case 'none':
      return formatNone
    default:
      return formatNone
  }
}

// ============================================================================
// JAPANESE READING GENERATION UTILITIES
// ============================================================================

/**
 * Converts a number to romaji (romanized Japanese)
 * Handles numbers up to 9999 with proper Japanese pronunciation rules
 * @param num - Number to convert (0-9999)
 * @param chyou - Whether this is for 兆 (chou) reading (affects pronunciation)
 * @returns Romaji string
 */
function convertToRomaji(num: number, chyou: boolean = false): string {
  const thousands = Math.floor(num / 1000)
  const hundreds = Math.floor((num / 100) % 10)
  const tens = Math.floor((num / 10) % 10)
  const ones = num % 10

  const parts: string[] = []

  // Handle thousands place
  if (thousands > 0) {
    switch (thousands) {
      case 1:
        parts.push('sen ')
        break
      case 2:
        parts.push('nisen ')
        break
      case 3:
        parts.push('sanzen ')
        break
      case 4:
        parts.push('yonsen ')
        break
      case 5:
        parts.push('gosen ')
        break
      case 6:
        parts.push('rokusen ')
        break
      case 7:
        parts.push('nanasen ')
        break
      case 8:
        parts.push('hassen ')
        break
      case 9:
        parts.push('kyuusen ')
        break
    }
  }

  // Handle hundreds place
  if (hundreds > 0) {
    switch (hundreds) {
      case 1:
        parts.push('hyaku ')
        break
      case 2:
        parts.push('nihyaku ')
        break
      case 3:
        parts.push('sanbyaku ')
        break
      case 4:
        parts.push('yonhyaku ')
        break
      case 5:
        parts.push('gohyaku ')
        break
      case 6:
        parts.push('roppyaku ')
        break
      case 7:
        parts.push('nanahyaku ')
        break
      case 8:
        parts.push('happyaku ')
        break
      case 9:
        parts.push('kyuuhyaku ')
        break
    }
  }

  // Handle tens place
  if (tens > 0) {
    switch (tens) {
      case 1:
        if (chyou && ones === 0) {
          parts.push('juc') // Special case for 兆 (chou)
        } else {
          parts.push('juu ')
        }
        break
      case 2:
        parts.push('nijuu ')
        break
      case 3:
        parts.push('sanjuu ')
        break
      case 4:
        parts.push('yonjuu ')
        break
      case 5:
        parts.push('gojuu ')
        break
      case 6:
        parts.push('rokujuu ')
        break
      case 7:
        parts.push('nanajuu ')
        break
      case 8:
        parts.push('hachijuu ')
        break
      case 9:
        parts.push('kyuujuu ')
        break
    }
  }

  // Handle ones place
  if (ones > 0) {
    switch (ones) {
      case 1:
        if (chyou) {
          parts.push('ic') // Special case for 兆 (chou)
        } else {
          parts.push('ichi')
        }
        break
      case 2:
        parts.push('ni')
        break
      case 3:
        parts.push('san')
        break
      case 4:
        parts.push('yon')
        break
      case 5:
        parts.push('go')
        break
      case 6:
        parts.push('roku')
        break
      case 7:
        parts.push('nana')
        break
      case 8:
        if (chyou) {
          parts.push('hac') // Special case for 兆 (chou)
        } else {
          parts.push('hachi')
        }
        break
      case 9:
        parts.push('kyuu')
        break
    }
  }

  return parts.join('')
}

/**
 * Converts romaji (romanized Japanese) to hiragana
 * Handles complex Japanese pronunciation patterns including counters and special readings
 * @param romaji - Romanized Japanese text
 * @returns Hiragana string
 */
function romajiToHiragana(romaji: string): string {
  // Comprehensive mapping for Japanese numbers and common patterns
  const hiraganaMap: { [key: string]: string } = {
    // Basic numbers (1-10)
    ichi: 'いち',
    ni: 'に',
    san: 'さん',
    yon: 'よん',
    go: 'ご',
    roku: 'ろく',
    nana: 'なな',
    hachi: 'はち',
    kyuu: 'きゅう',
    shichi: 'しち', // Alternative reading for 7 (used in months)
    shi: 'し', // Used for month 4

    // Individual syllables for counter readings
    ro: 'ろ',
    ha: 'は',
    ju: 'じゅ',
    juu: 'じゅう',

    // Tens (10-90)
    nijuu: 'にじゅう',
    sanjuu: 'さんじゅう',
    yonjuu: 'よんじゅう',
    gojuu: 'ごじゅう',
    rokujuu: 'ろくじゅう',
    nanajuu: 'ななじゅう',
    hachijuu: 'はちじゅう',
    kyuujuu: 'きゅうじゅう',

    // Hundreds (100-900)
    hyaku: 'ひゃく',
    nihyaku: 'にひゃく',
    sanbyaku: 'さんびゃく',
    yonhyaku: 'よんひゃく',
    gohyaku: 'ごひゃく',
    roppyaku: 'ろっぴゃく',
    nanahyaku: 'ななひゃく',
    happyaku: 'はっぴゃく',
    kyuuhyaku: 'きゅうひゃく',

    // Thousands (1000-9000)
    sen: 'せん',
    nisen: 'にせん',
    sanzen: 'さんぜん',
    yonsen: 'よんせん',
    gosen: 'ごせん',
    rokusen: 'ろくせん',
    nanasen: 'ななせん',
    hassen: 'はっせん',
    kyuusen: 'きゅうせん',

    // Large numbers (万, 億, 兆)
    mann: 'まん',
    oku: 'おく',
    chou: 'ちょう',

    // Date/time units
    nen: 'ねん',
    gatsu: 'がつ',
    nichi: 'にち',
    ji: 'じ',
    fun: 'ふん',
    byou: 'びょう',

    // Special day readings (1st-10th, 20th)
    tsuitachi: 'ついたち',
    futsuka: 'ふつか',
    mikka: 'みっか',
    yokka: 'よっか',
    itsuka: 'いつか',
    muika: 'むいか',
    nanoka: 'なのか',
    youka: 'ようか',
    kokonoka: 'ここのか',
    tooka: 'とおか',
    hatsuka: 'はつか',

    // Basic counters (fallback patterns)
    hon: 'ほん',
    mai: 'まい',
    // tsu: 'つ', // Removed to prevent breaking 'ついたち'
    ko: 'こ',
    hiki: 'ひき',
    sai: 'さい',
    satsu: 'さつ',
    en: 'えん',
  }

  // Create a comprehensive regex pattern to replace all romaji with hiragana
  let result = romaji

  // First, handle special day readings (these must be processed before other patterns)
  const specialDayPatterns = [
    { pattern: /\btsuitachi\b/g, replacement: 'ついたち' },
    { pattern: /\bfutsuka\b/g, replacement: 'ふつか' },
    { pattern: /\bmikka\b/g, replacement: 'みっか' },
    { pattern: /\byokka\b/g, replacement: 'よっか' },
    { pattern: /\bitsuka\b/g, replacement: 'いつか' },
    { pattern: /\bmuika\b/g, replacement: 'むいか' },
    { pattern: /\bnanoka\b/g, replacement: 'なのか' },
    { pattern: /\byouka\b/g, replacement: 'ようか' },
    { pattern: /\bkokonoka\b/g, replacement: 'ここのか' },
    { pattern: /\btooka\b/g, replacement: 'とおか' },
    { pattern: /\bhatsuka\b/g, replacement: 'はつか' },
  ]

  // Apply special day patterns first
  specialDayPatterns.forEach(({ pattern, replacement }) => {
    result = result.replace(pattern, replacement)
  })

  // Handle special concatenated patterns (before word boundaries)
  // Order matters - longer patterns first to avoid partial matches
  const specialPatterns = [
    // Special day patterns for dates ending in 4 (FIRST to avoid partial matches)
    { pattern: /juuyokka/g, replacement: 'じゅうよっか' },
    { pattern: /nijuu yokka/g, replacement: 'にじゅうよっか' },

    // Special minute patterns (FIRST to avoid partial matches)
    { pattern: /juuippun/g, replacement: 'じゅういっぷん' },
    { pattern: /nijuuippun/g, replacement: 'にじゅういっぷん' },
    { pattern: /sanjuuippun/g, replacement: 'さんじゅういっぷん' },
    { pattern: /yonjuuippun/g, replacement: 'よんじゅういっぷん' },
    { pattern: /gojuuippun/g, replacement: 'ごじゅういっぷん' },
    { pattern: /juusanpun/g, replacement: 'じゅうさんぷん' },
    { pattern: /nijuusanpun/g, replacement: 'にじゅうさんぷん' },
    { pattern: /juuyonpun/g, replacement: 'じゅうよんぷん' },
    { pattern: /nijuuyonpun/g, replacement: 'にじゅうよんぷん' },
    { pattern: /juuroppun/g, replacement: 'じゅうろっぷん' },
    { pattern: /nijuuroppun/g, replacement: 'にじゅうろっぷん' },
    { pattern: /juuhappun/g, replacement: 'じゅうはっぷん' },
    { pattern: /nijuuhappun/g, replacement: 'にじゅうはっぷん' },
    { pattern: /nijuppun/g, replacement: 'にじゅっぷん' },
    { pattern: /sanjuppun/g, replacement: 'さんじゅっぷん' },

    { pattern: /ippun/g, replacement: 'いっぷん' },
    { pattern: /sanpun/g, replacement: 'さんぷん' },
    { pattern: /yonpun/g, replacement: 'よんぷん' },
    { pattern: /roppun/g, replacement: 'ろっぷん' },
    { pattern: /happun/g, replacement: 'はっぷん' },
    { pattern: /juppun/g, replacement: 'じゅっぷん' },

    // Most specific counter patterns FIRST to avoid partial matches
    // Single word counter patterns (no spaces)
    { pattern: /juuippon/g, replacement: 'じゅういっぽん' },
    { pattern: /nijuuippon/g, replacement: 'にじゅういっぽん' },
    { pattern: /juusanbon/g, replacement: 'じゅうさんぼん' },
    { pattern: /nijuusanbon/g, replacement: 'にじゅうさんぼん' },
    { pattern: /juuroppon/g, replacement: 'じゅうろっぽん' },
    { pattern: /nijuuroppon/g, replacement: 'にじゅうろっぽん' },
    { pattern: /juuhappon/g, replacement: 'じゅうはっぽん' },
    { pattern: /nijuuhappon/g, replacement: 'にじゅうはっぽん' },
    { pattern: /nijuppon/g, replacement: 'にじゅっぽん' },
    { pattern: /sanjuppon/g, replacement: 'さんじゅっぽん' },

    { pattern: /ippon/g, replacement: 'いっぽん' },
    { pattern: /sanbon/g, replacement: 'さんぼん' },
    { pattern: /roppon/g, replacement: 'ろっぽん' },
    { pattern: /happon/g, replacement: 'はっぽん' },
    { pattern: /juppon/g, replacement: 'じゅっぽん' },
    { pattern: /nihon/g, replacement: 'にほん' },
    { pattern: /yonhon/g, replacement: 'よんほん' },
    { pattern: /gohon/g, replacement: 'ごほん' },
    { pattern: /nanahon/g, replacement: 'ななほん' },
    { pattern: /kyuuhon/g, replacement: 'きゅうほん' },

    // Ko counter patterns
    { pattern: /juuikko/g, replacement: 'じゅういっこ' },
    { pattern: /nijuuikko/g, replacement: 'にじゅういっこ' },
    { pattern: /juurokko/g, replacement: 'じゅうろっこ' },
    { pattern: /nijuurokko/g, replacement: 'にじゅうろっこ' },
    { pattern: /juuhakko/g, replacement: 'じゅうはっこ' },
    { pattern: /nijuuhakko/g, replacement: 'にじゅうはっこ' },
    { pattern: /nijukko/g, replacement: 'にじゅっこ' },
    { pattern: /sanjukko/g, replacement: 'さんじゅっこ' },

    { pattern: /ikko/g, replacement: 'いっこ' },
    { pattern: /rokko/g, replacement: 'ろっこ' },
    { pattern: /hakko/g, replacement: 'はっこ' },
    { pattern: /jukko/g, replacement: 'じゅっこ' },
    { pattern: /niko/g, replacement: 'にこ' },
    { pattern: /sanko/g, replacement: 'さんこ' },
    { pattern: /yonko/g, replacement: 'よんこ' },
    { pattern: /goko/g, replacement: 'ごこ' },
    { pattern: /nanako/g, replacement: 'ななこ' },
    { pattern: /kyuuko/g, replacement: 'きゅうこ' },

    // Hiki counter patterns
    { pattern: /juuippiki/g, replacement: 'じゅういっぴき' },
    { pattern: /nijuuippiki/g, replacement: 'にじゅういっぴき' },
    { pattern: /juusanbiki/g, replacement: 'じゅうさんびき' },
    { pattern: /nijuusanbiki/g, replacement: 'にじゅうさんびき' },
    { pattern: /juuroppiki/g, replacement: 'じゅうろっぴき' },
    { pattern: /nijuuroppiki/g, replacement: 'にじゅうろっぴき' },
    { pattern: /juuhappiki/g, replacement: 'じゅうはっぴき' },
    { pattern: /nijuuhappiki/g, replacement: 'にじゅうはっぴき' },
    { pattern: /nijuppiki/g, replacement: 'にじゅっぴき' },
    { pattern: /sanjuppiki/g, replacement: 'さんじゅっぴき' },

    { pattern: /ippiki/g, replacement: 'いっぴき' },
    { pattern: /sanbiki/g, replacement: 'さんびき' },
    { pattern: /roppiki/g, replacement: 'ろっぴき' },
    { pattern: /happiki/g, replacement: 'はっぴき' },
    { pattern: /juppiki/g, replacement: 'じゅっぴき' },
    { pattern: /nihiki/g, replacement: 'にひき' },
    { pattern: /yonhiki/g, replacement: 'よんひき' },
    { pattern: /gohiki/g, replacement: 'ごひき' },
    { pattern: /nanahiki/g, replacement: 'ななひき' },
    { pattern: /kyuuhiki/g, replacement: 'きゅうひき' },

    // Sai counter patterns
    { pattern: /juuissai/g, replacement: 'じゅういっさい' },
    { pattern: /nijuuissai/g, replacement: 'にじゅういっさい' },
    { pattern: /juuhassai/g, replacement: 'じゅうはっさい' },
    { pattern: /nijuuhassai/g, replacement: 'にじゅうはっさい' },

    { pattern: /issai/g, replacement: 'いっさい' },
    { pattern: /hassai/g, replacement: 'はっさい' },
    { pattern: /nisai/g, replacement: 'にさい' },
    { pattern: /sansai/g, replacement: 'さんさい' },
    { pattern: /yonsai/g, replacement: 'よんさい' },
    { pattern: /gosai/g, replacement: 'ごさい' },
    { pattern: /rokusai/g, replacement: 'ろくさい' },
    { pattern: /nanasai/g, replacement: 'ななさい' },
    { pattern: /kyuusai/g, replacement: 'きゅうさい' },
    { pattern: /jusai/g, replacement: 'じゅさい' },

    // Satsu counter patterns
    { pattern: /juuissatsu/g, replacement: 'じゅういっさつ' },
    { pattern: /nijuuissatsu/g, replacement: 'にじゅういっさつ' },
    { pattern: /juuhassatsu/g, replacement: 'じゅうはっさつ' },
    { pattern: /nijuuhassatsu/g, replacement: 'にじゅうはっさつ' },
    { pattern: /nijussatsu/g, replacement: 'にじゅっさつ' },
    { pattern: /sanjussatsu/g, replacement: 'さんじゅっさつ' },

    { pattern: /issatsu/g, replacement: 'いっさつ' },
    { pattern: /hassatsu/g, replacement: 'はっさつ' },
    { pattern: /jussatsu/g, replacement: 'じゅっさつ' },
    { pattern: /nisatsu/g, replacement: 'にさつ' },
    { pattern: /sansatsu/g, replacement: 'さんさつ' },
    { pattern: /yonsatsu/g, replacement: 'よんさつ' },
    { pattern: /gosatsu/g, replacement: 'ごさつ' },
    { pattern: /rokusatsu/g, replacement: 'ろくさつ' },
    { pattern: /nanasatsu/g, replacement: 'ななさつ' },
    { pattern: /kyuusatsu/g, replacement: 'きゅうさつ' },

    // Yen counter patterns
    { pattern: /juuyoen/g, replacement: 'じゅうよえん' },
    { pattern: /nijuuyoen/g, replacement: 'にじゅうよえん' },

    { pattern: /yoen/g, replacement: 'よえん' },
    { pattern: /ichien/g, replacement: 'いちえん' },
    { pattern: /nien/g, replacement: 'にえん' },
    { pattern: /sanen/g, replacement: 'さんえん' },
    { pattern: /goen/g, replacement: 'ごえん' },
    { pattern: /rokuen/g, replacement: 'ろくえん' },
    { pattern: /nanaen/g, replacement: 'ななえん' },
    { pattern: /hachien/g, replacement: 'はちえん' },
    { pattern: /kyuuen/g, replacement: 'きゅうえん' },
    { pattern: /juuen/g, replacement: 'じゅうえん' },

    // Mai counter patterns
    { pattern: /ichimai/g, replacement: 'いちまい' },
    { pattern: /nimai/g, replacement: 'にまい' },
    { pattern: /sanmai/g, replacement: 'さんまい' },
    { pattern: /yonmai/g, replacement: 'よんまい' },
    { pattern: /gomai/g, replacement: 'ごまい' },
    { pattern: /rokumai/g, replacement: 'ろくまい' },
    { pattern: /nanamai/g, replacement: 'ななまい' },
    { pattern: /hachimai/g, replacement: 'はちまい' },
    { pattern: /kyuumai/g, replacement: 'きゅうまい' },
    { pattern: /jumai/g, replacement: 'じゅまい' },

    // General tsu counter patterns
    { pattern: /hitotsu/g, replacement: 'ひとつ' },
    { pattern: /futatsu/g, replacement: 'ふたつ' },
    { pattern: /mittsu/g, replacement: 'みっつ' },
    { pattern: /yottsu/g, replacement: 'よっつ' },
    { pattern: /itsutsu/g, replacement: 'いつつ' },
    { pattern: /muttsu/g, replacement: 'むっつ' },
    { pattern: /nanatsu/g, replacement: 'ななつ' },
    { pattern: /yattsu/g, replacement: 'やっつ' },
    { pattern: /kokonotsu/g, replacement: 'ここのつ' },
    { pattern: /too/g, replacement: 'とお' },
    { pattern: /hatachi/g, replacement: 'はたち' },

    // THEN general patterns (these must come AFTER specific counter patterns)
    { pattern: /ppon/g, replacement: 'っぽん' },
    { pattern: /bon/g, replacement: 'ぼん' },
    { pattern: /kko/g, replacement: 'っこ' },
    { pattern: /ppiki/g, replacement: 'っぴき' },
    { pattern: /biki/g, replacement: 'びき' },
    { pattern: /ssai/g, replacement: 'っさい' },
    { pattern: /assai/g, replacement: 'あっさい' },
    { pattern: /ssatsu/g, replacement: 'っさつ' },
    { pattern: /oen/g, replacement: 'おえん' },

    // Space-separated counter patterns (at the end with spaces handled)
    { pattern: / hon/g, replacement: 'ほん' },
    { pattern: / mai/g, replacement: 'まい' },
    { pattern: / ko/g, replacement: 'こ' },
    { pattern: / hiki/g, replacement: 'ひき' },
    { pattern: / sai/g, replacement: 'さい' },
    { pattern: / satsu/g, replacement: 'さつ' },
    { pattern: / en/g, replacement: 'えん' },
    { pattern: / tsu/g, replacement: 'つ' },

    // Number patterns
    { pattern: /roku mann/g, replacement: 'ろくまん' }, // Handle "roku mann" with space
    { pattern: /rokumann/g, replacement: 'ろくまん' }, // Handle roku mann specifically
    { pattern: /hachimann/g, replacement: 'はちまん' },
    { pattern: /rokusen/g, replacement: 'ろくせん' },
    { pattern: /nanasen/g, replacement: 'ななせん' },
    { pattern: /hassen/g, replacement: 'はっせん' },
    { pattern: /kyuusen/g, replacement: 'きゅうせん' },
    { pattern: /nisen/g, replacement: 'にせん' },
    { pattern: /sanzen/g, replacement: 'さんぜん' },
    { pattern: /yonsen/g, replacement: 'よんせん' },
    { pattern: /gosen/g, replacement: 'ごせん' },
    { pattern: /roppyaku/g, replacement: 'ろっぴゃく' },
    { pattern: /happyaku/g, replacement: 'はっぴゃく' },
    { pattern: /sanbyaku/g, replacement: 'さんびゃく' },
    { pattern: /nihyaku/g, replacement: 'にひゃく' },
    { pattern: /kyuuhyaku/g, replacement: 'きゅうひゃく' },
    { pattern: /yonhyaku/g, replacement: 'よんひゃく' },
    { pattern: /gohyaku/g, replacement: 'ごひゃく' },
    { pattern: /nanahyaku/g, replacement: 'ななひゃく' },
    { pattern: /hachijuu/g, replacement: 'はちじゅう' },
    { pattern: /kyuujuu/g, replacement: 'きゅうじゅう' },
    { pattern: /rokujuu/g, replacement: 'ろくじゅう' },
    { pattern: /nanajuu/g, replacement: 'ななじゅう' },
    { pattern: /yonjuu/g, replacement: 'よんじゅう' },
    { pattern: /gojuu/g, replacement: 'ごじゅう' },
    { pattern: /sanjuu/g, replacement: 'さんじゅう' },
    { pattern: /nijuu/g, replacement: 'にじゅう' },
    { pattern: /juugo/g, replacement: 'じゅうご' },
    { pattern: /shichi/g, replacement: 'しち' }, // Add shichi for month 7
    { pattern: /shi/g, replacement: 'し' }, // Add shi for month 4
    { pattern: /hyaku/g, replacement: 'ひゃく' },
    { pattern: /juu/g, replacement: 'じゅう' },
    { pattern: /mann/g, replacement: 'まん' },
    { pattern: /sen/g, replacement: 'せん' },
    { pattern: /roku/g, replacement: 'ろく' }, // Handle roku before oku to avoid partial matches
    { pattern: /oku/g, replacement: 'おく' },
    { pattern: /chou/g, replacement: 'ちょう' },
  ]

  // Apply special patterns first (longer patterns to avoid partial matches)
  specialPatterns.forEach(({ pattern, replacement }) => {
    result = result.replace(pattern, replacement)
  })

  // Then replace remaining word-boundary patterns
  Object.entries(hiraganaMap).forEach(([romajiPattern, hiragana]) => {
    const regex = new RegExp(`\\b${romajiPattern}\\b`, 'g')
    result = result.replace(regex, hiragana)
  })

  // Clean up any leftover characters or numbers
  result = result.replace(/[0-9]/g, '') // Remove any numbers
  result = result.replace(/\s+/g, '') // Remove extra spaces

  // Handle any remaining individual syllables that weren't caught by patterns
  const remainingSyllables: { [key: string]: string } = {
    ro: 'ろ',
    ha: 'は',
    ju: 'じゅ',
    ni: 'に',
    san: 'さん',
    yon: 'よん',
    go: 'ご',
    nana: 'なな',
    hachi: 'はち',
    kyuu: 'きゅう',
  }

  Object.entries(remainingSyllables).forEach(([romaji, hiragana]) => {
    result = result.replace(new RegExp(`\\b${romaji}\\b`, 'g'), hiragana)
  })

  result = result.replace(/[a-zA-Z]/g, '') // Remove any remaining letters

  return result
}

/**
 * Converts a number to complete Japanese reading (kanji, furigana, romaji)
 * Handles large numbers up to 9999兆 with proper Japanese formatting
 * @param num - Number to convert
 * @returns Object with kanji, furigana, and romaji readings
 */
export function convertNumberToJapanese(num: number): {
  kanji: string
  furigana: string
  romaji: string
} {
  if (num > 9999999999999999 || num < 1) {
    return { kanji: '', furigana: '', romaji: '' }
  }

  const parts: number[] = []
  let tmp = num
  for (let i = 0; i < 4 && tmp > 0; i++) {
    const chunk = tmp % 10000
    parts.push(chunk)
    tmp = Math.floor(tmp / 10000)
  }

  let kanji = ''
  let romaji = ''

  for (let k = 0; k < parts.length; k++) {
    if (k === 0 && parts[k] !== 0) {
      const rPart = convertToRomaji(parts[k], false)
      romaji = rPart + romaji
      kanji = parts[k].toString() + kanji
    } else if (k === 1 && parts[k] !== 0) {
      const rPart = convertToRomaji(parts[k], false)
      romaji = rPart + ' mann ' + romaji // Add space before mann
      kanji = parts[k].toString() + '万' + kanji
    } else if (k === 2 && parts[k] !== 0) {
      const rPart = convertToRomaji(parts[k], false)
      romaji = rPart + ' oku ' + romaji // Add space before oku
      kanji = parts[k].toString() + '億' + kanji
    } else if (k === 3 && parts[k] !== 0) {
      const rPart = convertToRomaji(parts[k], true)
      romaji = rPart + ' chou ' + romaji // Add space before chou
      kanji = parts[k].toString() + '兆' + kanji
    }
  }

  // Generate proper furigana - only the reading, not the kanji
  const cleanRomaji = romaji.trim()
  const furigana = romajiToHiragana(cleanRomaji)

  return { kanji, furigana, romaji: cleanRomaji }
}

// ============================================================================
// DATE READING GENERATION
// ============================================================================

/**
 * Converts a date object to Japanese reading with specified components
 * Handles years, months, days, hours, minutes, and seconds with proper Japanese readings
 * @param date - Date object with year, month, day, hour, minute, second
 * @param components - Which date components to include in the reading
 * @returns Object with kanji, furigana, and romaji readings
 */
export function convertDateToJapanese(
  date: { year: number; month: number; day: number; hour: number; minute: number; second: number },
  components: ('year' | 'month' | 'day' | 'hour' | 'minute' | 'second')[],
): { kanji: string; furigana: string; romaji: string } {
  const parts: string[] = []
  const romajiParts: string[] = []

  // Year - use regular number reading + 年
  if (components.includes('year') && date.year > 0) {
    const yearReading = convertNumberToJapanese(date.year)
    parts.push(yearReading.kanji + '年')
    romajiParts.push(yearReading.romaji + ' nen')
  }

  // Month - use special month readings (some months have different pronunciations)
  if (components.includes('month') && date.month > 0) {
    const monthRomaji = convertMonthToRomaji(date.month)
    const monthKanji = date.month.toString().padStart(2, '0') + '月'
    parts.push(monthKanji)
    romajiParts.push(monthRomaji + ' gatsu')
  }

  // Day - use special day readings (days of the month have unique pronunciations)
  if (components.includes('day') && date.day > 0) {
    const dayRomaji = convertDayToRomaji(date.day)
    parts.push(date.day.toString().padStart(2, '0') + '日')
    romajiParts.push(dayRomaji)
  }

  // Time components (hour, minute, second)
  if (
    components.includes('hour') ||
    components.includes('minute') ||
    components.includes('second')
  ) {
    if (components.includes('hour') && date.hour > 0) {
      const hourReading = convertNumberToJapanese(date.hour)
      parts.push(hourReading.kanji + '時')
      romajiParts.push(hourReading.romaji + ' ji')
    }

    if (components.includes('minute') && date.minute > 0) {
      const minuteRomaji = convertMinuteToRomaji(date.minute)
      parts.push(date.minute.toString() + '分')
      romajiParts.push(minuteRomaji)
    }

    if (components.includes('second') && date.second > 0) {
      const secondReading = convertNumberToJapanese(date.second)
      parts.push(secondReading.kanji + '秒')
      romajiParts.push(secondReading.romaji + ' byou')
    }
  }

  const kanji = parts.join('')
  const romaji = romajiParts.join(' ')

  // Generate proper furigana - only the reading, not the kanji
  const furigana = romajiToHiragana(romaji)

  return { kanji, furigana, romaji: romaji.trim() }
}

/**
 * Converts month number to romaji using special month readings
 * Some months have different pronunciations than regular numbers
 * @param month - Month number (1-12)
 * @returns Romaji string for the month
 */
function convertMonthToRomaji(month: number): string {
  switch (month) {
    case 1:
      return 'ichi'
    case 2:
      return 'ni'
    case 3:
      return 'san'
    case 4:
      return 'shi' // Use shi instead of yon for April
    case 5:
      return 'go'
    case 6:
      return 'roku'
    case 7:
      return 'shichi' // Use shichi instead of nana for months
    case 8:
      return 'hachi'
    case 9:
      return 'kyuu'
    case 10:
      return 'juu'
    case 11:
      return 'juuichi'
    case 12:
      return 'juuni'
    default:
      return month.toString()
  }
}

/**
 * Converts minute number to romaji using special minute readings
 * Minutes have counter-like readings that differ from regular numbers
 * @param minute - Minute number (1-59)
 * @returns Romaji string for the minute
 */
function convertMinuteToRomaji(minute: number): string {
  // Get the base number reading first
  const baseNumberReading = convertNumberToJapanese(minute)

  // Apply special minute reading rules based on the last digit
  if (minute === 1) {
    return 'ippun'
  } else if (minute === 3) {
    return 'sanpun'
  } else if (minute === 4) {
    return 'yonpun'
  } else if (minute === 6) {
    return 'roppun'
  } else if (minute === 8) {
    return 'happun'
  } else if (minute === 10) {
    return 'juppun'
  } else if (minute % 10 === 1) {
    // For numbers ending in 1 (11, 21, 31, etc.), replace the final "ichi" with "ippun"
    return baseNumberReading.romaji.replace(/\bichi$/, 'ippun')
  } else if (minute % 10 === 3) {
    // For numbers ending in 3 (13, 23, 33, etc.), replace the final "san" with "sanpun"
    return baseNumberReading.romaji.replace(/\bsan$/, 'sanpun')
  } else if (minute % 10 === 4) {
    // For numbers ending in 4 (14, 24, 34, etc.), replace the final "yon" with "yonpun"
    return baseNumberReading.romaji.replace(/\byon$/, 'yonpun')
  } else if (minute % 10 === 6) {
    // For numbers ending in 6 (16, 26, 36, etc.), replace the final "roku" with "roppun"
    return baseNumberReading.romaji.replace(/\broku$/, 'roppun')
  } else if (minute % 10 === 8) {
    // For numbers ending in 8 (18, 28, 38, etc.), replace the final "hachi" with "happun"
    return baseNumberReading.romaji.replace(/\bhachi$/, 'happun')
  } else if (minute % 10 === 0 && minute > 10) {
    // For numbers ending in 0 (20, 30, etc.), add "ppun" after the base
    return baseNumberReading.romaji + 'ppun'
  } else {
    // For all other numbers (2, 5, 7, 9, 12, 15, 17, 19, etc.), just add "fun"
    return baseNumberReading.romaji + ' fun'
  }
}

/**
 * Converts day number to romaji using special day readings
 * Days of the month have unique pronunciations (1st = tsuitachi, 2nd = futsuka, etc.)
 * @param day - Day number (1-31)
 * @returns Romaji string for the day
 */
function convertDayToRomaji(day: number): string {
  switch (day) {
    case 1:
      return 'tsuitachi'
    case 2:
      return 'futsuka'
    case 3:
      return 'mikka'
    case 4:
      return 'yokka'
    case 5:
      return 'itsuka'
    case 6:
      return 'muika'
    case 7:
      return 'nanoka'
    case 8:
      return 'youka'
    case 9:
      return 'kokonoka'
    case 10:
      return 'tooka'
    case 11:
      return 'juuichi nichi'
    case 12:
      return 'juuni nichi'
    case 13:
      return 'juusan nichi'
    case 14:
      return 'juuyokka'
    case 15:
      return 'juugo nichi'
    case 16:
      return 'juuroku nichi'
    case 17:
      return 'juunana nichi'
    case 18:
      return 'juuhachi nichi'
    case 19:
      return 'juukyuu nichi'
    case 20:
      return 'hatsuka'
    case 21:
      return 'nijuu ichi nichi'
    case 22:
      return 'nijuu ni nichi'
    case 23:
      return 'nijuu san nichi'
    case 24:
      return 'nijuu yokka'
    case 25:
      return 'nijuu go nichi'
    case 26:
      return 'nijuu roku nichi'
    case 27:
      return 'nijuu nana nichi'
    case 28:
      return 'nijuu hachi nichi'
    case 29:
      return 'nijuu kyuu nichi'
    case 30:
      return 'sanjuu nichi'
    case 31:
      return 'sanjuu ichi nichi'
    default:
      return day.toString() + ' nichi'
  }
}

// ============================================================================
// COUNTER READING GENERATION
// ============================================================================

/**
 * Converts a number with a Japanese counter to complete reading
 * Handles various counter types with their specific pronunciation rules
 * @param num - Number to convert
 * @param counterType - Type of counter (hon, mai, ko, etc.)
 * @returns Object with kanji, furigana, and romaji readings
 */
export function convertCounter(
  num: number,
  counterType: string,
): { kanji: string; furigana: string; romaji: string } {
  const counter = AVAILABLE_COUNTERS.find((c) => c.id === counterType)

  if (!counter) {
    return { kanji: '', furigana: '', romaji: '' }
  }

  let kanji = num.toString() + counter.kanji

  // For most counters, we need to combine the full number reading with counter-specific modifications
  // Get the base number reading first
  const baseNumberReading = convertNumberToJapanese(num)
  let romaji = ''

  // Apply special counter reading rules based on the last digit and specific numbers
  switch (counterType) {
    case 'hon': // Long objects (本) - bottles, pens, etc.
      if (num === 1) {
        romaji = 'ippon'
      } else if (num === 3) {
        romaji = 'sanbon'
      } else if (num === 6) {
        romaji = 'roppon'
      } else if (num === 8) {
        romaji = 'happon'
      } else if (num === 10) {
        romaji = 'juppon'
      } else if (num % 10 === 1) {
        // For numbers ending in 1 (11, 21, 31, etc.), replace the final "ichi" with "ippon"
        romaji = baseNumberReading.romaji.replace(/\bichi$/, 'ippon')
      } else if (num % 10 === 3) {
        // For numbers ending in 3 (13, 23, 33, etc.), replace the final "san" with "sanbon"
        romaji = baseNumberReading.romaji.replace(/\bsan$/, 'sanbon')
      } else if (num % 10 === 6) {
        // For numbers ending in 6 (16, 26, 36, etc.), replace the final "roku" with "roppon"
        romaji = baseNumberReading.romaji.replace(/\broku$/, 'roppon')
      } else if (num % 10 === 8) {
        // For numbers ending in 8 (18, 28, 38, etc.), replace the final "hachi" with "happon"
        romaji = baseNumberReading.romaji.replace(/\bhachi$/, 'happon')
      } else if (num % 10 === 0 && num > 10) {
        // For numbers ending in 0 (20, 30, etc.), add "ppon" after the base
        romaji = baseNumberReading.romaji + 'ppon'
      } else {
        // For all other numbers, just add "hon"
        romaji = baseNumberReading.romaji + ' hon'
      }
      break

    case 'mai': // Flat objects (枚) - papers, cards, etc.
      romaji = baseNumberReading.romaji + ' mai'
      break

    case 'ko': // Small objects (個) - apples, balls, etc.
      if (num === 1) {
        romaji = 'ikko'
      } else if (num === 6) {
        romaji = 'rokko'
      } else if (num === 8) {
        romaji = 'hakko'
      } else if (num === 10) {
        romaji = 'jukko'
      } else if (num % 10 === 1) {
        // For numbers ending in 1, replace "ichi" with "ikko"
        romaji = baseNumberReading.romaji.replace(/\bichi$/, 'ikko')
      } else if (num % 10 === 6) {
        // For numbers ending in 6, replace "roku" with "rokko"
        romaji = baseNumberReading.romaji.replace(/\broku$/, 'rokko')
      } else if (num % 10 === 8) {
        // For numbers ending in 8, replace "hachi" with "hakko"
        romaji = baseNumberReading.romaji.replace(/\bhachi$/, 'hakko')
      } else if (num % 10 === 0 && num > 10) {
        // For numbers ending in 0, add "kko"
        romaji = baseNumberReading.romaji + 'kko'
      } else {
        // For all other numbers, just add "ko"
        romaji = baseNumberReading.romaji + ' ko'
      }
      break

    case 'tsu': // General items (つ) - these have completely different readings for 1-10
      switch (num) {
        case 1:
          romaji = 'hitotsu'
          break
        case 2:
          romaji = 'futatsu'
          break
        case 3:
          romaji = 'mittsu'
          break
        case 4:
          romaji = 'yottsu'
          break
        case 5:
          romaji = 'itsutsu'
          break
        case 6:
          romaji = 'muttsu'
          break
        case 7:
          romaji = 'nanatsu'
          break
        case 8:
          romaji = 'yattsu'
          break
        case 9:
          romaji = 'kokonotsu'
          break
        case 10:
          romaji = 'too'
          break
        default:
          // For numbers > 10, use regular number + tsu
          romaji = baseNumberReading.romaji + ' tsu'
      }
      break

    case 'hiki': // Small animals (匹) - cats, dogs, etc.
      if (num === 1) {
        romaji = 'ippiki'
      } else if (num === 3) {
        romaji = 'sanbiki'
      } else if (num === 6) {
        romaji = 'roppiki'
      } else if (num === 8) {
        romaji = 'happiki'
      } else if (num === 10) {
        romaji = 'juppiki'
      } else if (num % 10 === 1) {
        // For numbers ending in 1, replace "ichi" with "ippiki"
        romaji = baseNumberReading.romaji.replace(/\bichi$/, 'ippiki')
      } else if (num % 10 === 3) {
        // For numbers ending in 3, replace "san" with "sanbiki"
        romaji = baseNumberReading.romaji.replace(/\bsan$/, 'sanbiki')
      } else if (num % 10 === 6) {
        // For numbers ending in 6, replace "roku" with "roppiki"
        romaji = baseNumberReading.romaji.replace(/\broku$/, 'roppiki')
      } else if (num % 10 === 8) {
        // For numbers ending in 8, replace "hachi" with "happiki"
        romaji = baseNumberReading.romaji.replace(/\bhachi$/, 'happiki')
      } else if (num % 10 === 0 && num > 10) {
        // For numbers ending in 0, add "ppiki"
        romaji = baseNumberReading.romaji + 'ppiki'
      } else {
        // For all other numbers, just add "hiki"
        romaji = baseNumberReading.romaji + ' hiki'
      }
      break

    case 'sai': // Age (歳)
      if (num === 20) {
        romaji = 'hatachi'
      } else if (num === 1) {
        romaji = 'issai'
      } else if (num === 8) {
        romaji = 'hassai'
      } else if (num % 10 === 1) {
        // For numbers ending in 1, replace "ichi" with "issai"
        romaji = baseNumberReading.romaji.replace(/\bichi$/, 'issai')
      } else if (num % 10 === 8) {
        // For numbers ending in 8, replace "hachi" with "hassai"
        romaji = baseNumberReading.romaji.replace(/\bhachi$/, 'hassai')
      } else {
        // For all other numbers, just add "sai"
        romaji = baseNumberReading.romaji + ' sai'
      }
      break

    case 'satsu': // Books (冊)
      if (num === 1) {
        romaji = 'issatsu'
      } else if (num === 8) {
        romaji = 'hassatsu'
      } else if (num === 10) {
        romaji = 'jussatsu'
      } else if (num % 10 === 1) {
        // For numbers ending in 1, replace "ichi" with "issatsu"
        romaji = baseNumberReading.romaji.replace(/\bichi$/, 'issatsu')
      } else if (num % 10 === 8) {
        // For numbers ending in 8, replace "hachi" with "hassatsu"
        romaji = baseNumberReading.romaji.replace(/\bhachi$/, 'hassatsu')
      } else if (num % 10 === 0 && num > 10) {
        // For numbers ending in 0, add "ssatsu"
        romaji = baseNumberReading.romaji + 'ssatsu'
      } else {
        // For all other numbers, just add "satsu"
        romaji = baseNumberReading.romaji + ' satsu'
      }
      break

    case 'yen': // Currency (円)
      if (num % 10 === 4) {
        // For numbers ending in 4, replace "yon" with "yoen"
        romaji = baseNumberReading.romaji.replace(/\byon$/, 'yoen')
      } else {
        // For all other numbers, just add "en"
        romaji = baseNumberReading.romaji + ' en'
      }
      break

    default:
      romaji = baseNumberReading.romaji + ' ' + counter.romaji
  }

  // Clean up any double spaces
  romaji = romaji.replace(/\s+/g, ' ').trim()

  // Generate proper furigana - only the reading, not the kanji
  const furigana = romajiToHiragana(romaji)

  return { kanji, furigana, romaji }
}

// ============================================================================
// DATE FORMATTING UTILITIES
// ============================================================================

/**
 * Generates a random date based on specified components
 * Avoids generating 0 for minutes/seconds as they have no meaningful reading practice
 * @param components - Which date components to include
 * @returns Random Date object
 */
export function generateRandomDate(
  components: ('year' | 'month' | 'day' | 'hour' | 'minute' | 'second')[],
): Date {
  const now = new Date()
  const date = new Date()

  if (components.includes('year')) {
    // Generate years between 1700 and 2200 (500 year range)
    date.setFullYear(Math.floor(Math.random() * 500) + 1700)
  }

  if (components.includes('month')) {
    date.setMonth(Math.floor(Math.random() * 12))
  }

  if (components.includes('day')) {
    date.setDate(Math.floor(Math.random() * 28) + 1)
  }

  if (components.includes('hour')) {
    date.setHours(Math.floor(Math.random() * 24))
  }

  if (components.includes('minute')) {
    // Generate 1-59 minutes to avoid 0 (which has no meaningful reading practice)
    date.setMinutes(Math.floor(Math.random() * 59) + 1)
  }

  if (components.includes('second')) {
    // Generate 1-59 seconds to avoid 0 (which has no meaningful reading practice)
    date.setSeconds(Math.floor(Math.random() * 59) + 1)
  }

  return date
}

/**
 * Formats a date for display based on specified components and time format
 * Creates a readable Japanese date/time string
 * @param date - Date object to format
 * @param components - Which date components to include
 * @param timeFormat - 12-hour or 24-hour format
 * @returns Formatted date string
 */
export function formatDateForDisplay(
  date: Date,
  components: ('year' | 'month' | 'day' | 'hour' | 'minute' | 'second')[],
  timeFormat: '12-hour' | '24-hour',
): string {
  const parts: string[] = []

  if (components.includes('year')) {
    parts.push(date.getFullYear().toString() + '年')
  }

  if (components.includes('month')) {
    parts.push((date.getMonth() + 1).toString().padStart(2, '0') + '月')
  }

  if (components.includes('day')) {
    parts.push(date.getDate().toString().padStart(2, '0') + '日')
  }

  if (
    components.includes('hour') ||
    components.includes('minute') ||
    components.includes('second')
  ) {
    let hours = date.getHours()
    let ampm = ''

    if (timeFormat === '12-hour') {
      ampm = hours >= 12 ? 'PM' : 'AM'
      hours = hours % 12
      hours = hours ? hours : 12
    }

    const timeParts: string[] = []

    if (components.includes('hour')) {
      timeParts.push(hours.toString().padStart(2, '0') + '時')
    }

    if (components.includes('minute')) {
      timeParts.push(date.getMinutes().toString().padStart(2, '0') + '分')
    }

    if (components.includes('second')) {
      timeParts.push(date.getSeconds().toString().padStart(2, '0') + '秒')
    }

    const timeString = timeParts.join('')
    parts.push(ampm ? `${timeString} ${ampm}` : timeString)
  }

  return parts.join('')
}

// ============================================================================
// COUNTER UTILITIES
// ============================================================================

/**
 * Available Japanese counters with their properties
 * Each counter has specific pronunciation rules and usage examples
 */
export const AVAILABLE_COUNTERS = [
  { id: 'hon', kanji: '本', romaji: 'hon', english: 'long objects', example: 'books, pens' },
  { id: 'mai', kanji: '枚', romaji: 'mai', english: 'flat objects', example: 'papers, cards' },
  { id: 'tsu', kanji: 'つ', romaji: 'tsu', english: 'general items', example: 'things, objects' },
  { id: 'ko', kanji: '個', romaji: 'ko', english: 'small objects', example: 'apples, balls' },
  { id: 'hiki', kanji: '匹', romaji: 'hiki', english: 'small animals', example: 'cats, dogs' },
  { id: 'sai', kanji: '歳', romaji: 'sai', english: 'age', example: 'years old' },
  { id: 'satsu', kanji: '冊', romaji: 'satsu', english: 'books', example: 'volumes' },
  { id: 'yen', kanji: '円', romaji: 'en', english: 'currency', example: 'Japanese yen' },
] as const

/**
 * Gets a random counter from the selected counters list
 * @param selectedCounters - Array of selected counter IDs
 * @returns Random counter ID or null if no counters selected
 */
export function getRandomCounter(selectedCounters: string[]): string | null {
  if (selectedCounters.length === 0) return null
  return selectedCounters[Math.floor(Math.random() * selectedCounters.length)]
}

/**
 * Generates a random number with specified digit range
 * @param minDigits - Minimum number of digits
 * @param maxDigits - Maximum number of digits
 * @returns Random number as string
 */
export function generateRandomNumber(minDigits: number, maxDigits: number): string {
  const digits = Math.floor(Math.random() * (maxDigits - minDigits + 1)) + minDigits
  const min = Math.pow(10, digits - 1)
  const max = Math.pow(10, digits) - 1
  return (Math.floor(Math.random() * (max - min + 1)) + min).toString()
}
