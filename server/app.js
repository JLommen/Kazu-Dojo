import path from 'node:path'
import express from 'express'

const distDir = path.join(import.meta.dirname, 'dist')

const MAX_TEXT_LENGTH = 100
const DAY_MS = 24 * 60 * 60 * 1000

// Limits for all visitors together, to keep the Google bill at zero. Google's monthly free tier for
// this voice is at least 1 million characters, and 30,000 a day stays below that.
const RATE_LIMIT_MS = 3000
const DAILY_CHARACTERS = 30_000

const CACHE_SIZE = 500
const GOOGLE_TTS_URL = 'https://texttospeech.googleapis.com/v1/text:synthesize'

async function synthesize(text, apiKey, fetch) {
  const response = await fetch(GOOGLE_TTS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: 'ja-JP', name: 'ja-JP-Wavenet-D' },
      audioConfig: { audioEncoding: 'MP3', speakingRate: 0.8 },
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    throw new Error(`Google TTS answered ${response.status}: ${await response.text()}`)
  }
  const { audioContent } = await response.json()
  return Buffer.from(audioContent, 'base64')
}

/**
 * Guards the calls that cost money. Returns how many ms to wait, or 0 if the call may go ahead.
 * The counts are kept in memory, so this only covers everyone if a single copy of the server runs.
 */
function createSpendingGuard(now) {
  let lastCall = -Infinity
  let day = 0
  let charactersToday = 0

  return (characters) => {
    const time = now()
    const today = Math.floor(time / DAY_MS)
    if (today !== day) {
      day = today
      charactersToday = 0
    }
    if (charactersToday + characters > DAILY_CHARACTERS) return (today + 1) * DAY_MS - time
    if (time - lastCall < RATE_LIMIT_MS) return RATE_LIMIT_MS - (time - lastCall)

    lastCall = time
    charactersToday += characters
    return 0
  }
}

export function createApp({ apiKey, fetch = globalThis.fetch, now = Date.now }) {
  const app = express()
  const waitTime = createSpendingGuard(now)
  const audioCache = new Map()

  app.use(express.json())

  app.post('/api/tts', async (req, res) => {
    const text = req.body?.text
    // The app only sends readings, so anything that isn't hiragana is refused
    if (typeof text !== 'string' || text.length > MAX_TEXT_LENGTH || !/^[ぁ-ん]+$/.test(text)) {
      return res.status(400).json({ error: `Text must be 1-${MAX_TEXT_LENGTH} hiragana` })
    }
    if (!apiKey) return res.status(503).json({ error: 'TTS service not configured' })

    let audio = audioCache.get(text)
    if (!audio) {
      const wait = waitTime(text.length)
      if (wait > 0) {
        const seconds = Math.ceil(wait / 1000)
        return res
          .status(429)
          .set('Retry-After', String(seconds))
          .json({ error: `Speech limit reached, try again in ${seconds} seconds` })
      }
      try {
        audio = await synthesize(text, apiKey, fetch)
      } catch (error) {
        console.error('TTS failed:', error)
        return res.status(502).json({ error: 'TTS service temporarily unavailable' })
      }
      // A Map keeps insertion order, so the first key is the oldest
      if (audioCache.size >= CACHE_SIZE) audioCache.delete(audioCache.keys().next().value)
      audioCache.set(text, audio)
    }
    res.type('audio/mpeg').send(audio)
  })

  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', ttsConfigured: !!apiKey })
  })

  app.use(express.static(distDir))
  app.get('*', (req, res) => res.sendFile(path.join(distDir, 'index.html')))

  return app
}
