let audio: HTMLAudioElement | null = null
/** The last clip, so replaying it doesn't need the server. */
let lastClip: { text: string; url: string } | null = null
/** Goes up with every call, so a slow response for an old item isn't played. */
let currentRequest = 0

async function fetchClip(text: string): Promise<string> {
  if (lastClip?.text === text) return lastClip.url

  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!response.ok) throw new Error(`TTS request failed with status ${response.status}`)

  const url = URL.createObjectURL(await response.blob())
  if (lastClip) URL.revokeObjectURL(lastClip.url)
  lastClip = { text, url }
  return url
}

function speakWithBrowser(text: string) {
  if (!('speechSynthesis' in window)) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.8
  speechSynthesis.speak(utterance)
}

export function stopSpeech() {
  currentRequest++
  audio?.pause()
  audio = null
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}

/** Speaks Japanese text with the server's voice, or the browser's if that isn't available. */
export async function speak(text: string) {
  stopSpeech()
  const request = currentRequest
  try {
    const url = await fetchClip(text)
    if (request !== currentRequest) return
    audio = new Audio(url)
    await audio.play()
  } catch (error) {
    if (request !== currentRequest) return
    console.warn('Using the browser voice instead:', error)
    speakWithBrowser(text)
  }
}
