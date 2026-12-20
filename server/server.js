import 'dotenv/config'
import { createApp } from './app.js'

const PORT = process.env.PORT || 8080
const SHUTDOWN_TIMEOUT_MS = 10_000

const apiKey = process.env.GOOGLE_API_KEY

const server = createApp({ apiKey }).listen(PORT, () => {
  console.log(`Server running on port ${PORT}, Google TTS ${apiKey ? 'enabled' : 'not configured'}`)
})

function shutDown(signal) {
  console.log(`Received ${signal}, shutting down`)
  server.close(() => process.exit(0))
  setTimeout(() => {
    console.error('Connections did not close in time, forcing shutdown')
    process.exit(1)
  }, SHUTDOWN_TIMEOUT_MS).unref()
}

process.on('SIGTERM', shutDown)
process.on('SIGINT', shutDown)
