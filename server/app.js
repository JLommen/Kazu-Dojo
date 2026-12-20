import path from 'node:path'
import express from 'express'

const distDir = path.join(import.meta.dirname, 'dist')

const MAX_TEXT_LENGTH = 100
const RATE_LIMIT_MS = 3000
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

/** Allows one call per visitor per RATE_LIMIT_MS. Returns how long to wait, or 0 if allowed. */
function createRateLimiter(now) {
  const lastCalls = new Map()

  return (visitor) => {
    const time = now()
    for (const [key, lastCall] of lastCalls) {
      if (time - lastCall >= RATE_LIMIT_MS) lastCalls.delete(key)
    }
    if (lastCalls.has(visitor)) return RATE_LIMIT_MS - (time - lastCalls.get(visitor))
    lastCalls.set(visitor, time)
    return 0
  }
}

export function createApp({ apiKey, fetch = globalThis.fetch, now = Date.now }) {
  const app = express()
  const waitTime = createRateLimiter(now)
  const audioCache = new Map()

  // Cloud Run's proxy adds the visitor's address as the last X-Forwarded-For entry
  app.set('trust proxy', 1)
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
      const wait = waitTime(req.ip)
      if (wait > 0) {
        const seconds = Math.ceil(wait / 1000)
        return res
          .status(429)
          .set('Retry-After', String(seconds))
          .json({ error: `Please wait ${seconds} seconds before the next request` })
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
