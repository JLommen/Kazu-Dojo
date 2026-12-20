import 'dotenv/config'
import path from 'node:path'
import express from 'express'

const distDir = path.join(import.meta.dirname, 'dist')

const app = express()
const PORT = process.env.PORT || 8080

// Middleware
app.use(express.json())

// Rate limiting: track last API call globally
let lastCallTime = 0
const RATE_LIMIT_MS = 3000 // 3 seconds between calls

// Rate limiting middleware
const rateLimit = (req, res, next) => {
  const now = Date.now()

  if (lastCallTime && now - lastCallTime < RATE_LIMIT_MS) {
    const remaining = Math.ceil((RATE_LIMIT_MS - (now - lastCallTime)) / 1000)
    return res.status(429).json({
      error: `Rate limit exceeded. Please wait ${remaining} seconds before making another TTS request.`,
    })
  }

  lastCallTime = now
  next()
}

// API Routes (before static file serving)
app.post('/api/tts', rateLimit, async (req, res) => {
  try {
    const { text } = req.body

    // Validate input
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required and must be a string' })
    }

    // Check for empty or whitespace-only text
    if (text.trim().length === 0) {
      return res.status(400).json({ error: 'Text cannot be empty or contain only whitespace' })
    }

    // Check text length (100 characters is sufficient for date/number readings)
    const MAX_TEXT_LENGTH = 100
    if (text.length > MAX_TEXT_LENGTH) {
      return res.status(400).json({
        error: `Text is too long. Maximum allowed length is ${MAX_TEXT_LENGTH} characters. Your text has ${text.length} characters.`,
      })
    }

    // Check if API key is configured
    if (!process.env.GOOGLE_API_KEY) {
      return res.status(500).json({ error: 'TTS service not configured' })
    }

    // Prepare request for Google TTS API
    const requestBody = {
      input: { text },
      voice: {
        languageCode: 'ja-JP',
        name: 'ja-JP-Wavenet-D',
      },
      audioConfig: {
        audioEncoding: 'MP3',
        speakingRate: 0.8,
      },
    }

    // Make request to Google TTS API
    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${process.env.GOOGLE_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      },
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Google TTS API error:', response.status, errorText)
      return res.status(response.status).json({
        error: 'TTS service temporarily unavailable',
      })
    }

    const ttsResponse = await response.json()

    // Convert base64 audio to binary and send as MP3
    const audioContent = ttsResponse.audioContent
    const audioBuffer = Buffer.from(audioContent, 'base64')

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
    })

    res.send(audioBuffer)
  } catch (error) {
    console.error('TTS endpoint error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    ttsConfigured: !!process.env.GOOGLE_API_KEY,
  })
})

// Serve static files from Vue build
app.use(express.static(distDir))

// Catch-all handler: send back Vues index.html file for client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Google API Key configured: ${!!process.env.GOOGLE_API_KEY}`)
})

// Graceful shutdown handling
const gracefulShutdown = (signal) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`)

  server.close(() => {
    console.log('HTTP server closed.')
    process.exit(0)
  })

  // Force close after 10 seconds
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down')
    process.exit(1)
  }, 10)
}

// Listen for shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))
