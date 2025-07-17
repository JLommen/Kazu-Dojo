// ============================================================================
// TYPESCRIPT INTERFACES
// ============================================================================

/**
 * Text-to-Speech Service for Japanese pronunciation
 * Handles integrated backend API with caching, rate limiting, and audio management
 * Provides high-quality Japanese speech synthesis for the learning app
 */
class TTSService {
  // Rate limiting: track when we last made an API call
  private lastCallTime: number = 0

  // Cooldown period between API calls (3 seconds to match backend)
  private cooldownMs: number = 3000

  // Cache for audio blobs to avoid re-synthesizing the same text
  private audioCache: Map<string, { blob: Blob; url: string }> = new Map()

  // Reference to currently playing audio element (for stopping playback)
  private currentAudio: HTMLAudioElement | null = null

  /**
   * Make a call to the integrated backend TTS API
   * Handles rate limiting and converts the response to audio blob
   * @param text - Japanese text to synthesize
   * @returns Promise<Blob> - Audio blob ready for playback
   */
  private async makeTTSCall(text: string): Promise<Blob> {
    // Rate limiting: prevent too many API calls
    const now = Date.now()
    if (now - this.lastCallTime < this.cooldownMs) {
      const remaining = this.cooldownMs - (now - this.lastCallTime)
      throw new Error(
        `Rate limit: please wait ${Math.ceil(remaining / 1000)} seconds between TTS requests`,
      )
    }

    // Make HTTP request to integrated backend TTS API (same origin)
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    })

    // Handle API errors
    if (!response.ok) {
      if (response.status === 429) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Rate limit exceeded')
      }

      const errorText = await response.text()
      throw new Error(`TTS API error: ${response.status} - ${errorText}`)
    }

    // Update rate limiting timestamp and return audio blob
    this.lastCallTime = now
    return await response.blob()
  }

  /**
   * Synthesize speech from text with caching
   * Returns cached audio if available, otherwise calls backend TTS API
   * @param text - Japanese text to synthesize
   * @returns Promise<Blob> - Audio blob ready for playback
   */
  async synthesizeSpeech(text: string): Promise<Blob> {
    // Check if we already have this text cached
    const cached = this.audioCache.get(text)
    if (cached) {
      return cached.blob // Return cached audio to avoid API calls
    }

    try {
      // Synthesize new audio via backend TTS API
      const blob = await this.makeTTSCall(text)

      // Cache the result for future use
      const url = URL.createObjectURL(blob)
      this.audioCache.set(text, { blob, url })

      return blob
    } catch (error) {
      console.error('TTS synthesis failed:', error)
      throw error
    }
  }

  /**
   * Play synthesized speech immediately
   * Stops any currently playing audio and starts new playback
   * @param text - Japanese text to speak
   */
  async playSpeech(text: string): Promise<void> {
    try {
      // Stop any currently playing audio to avoid overlapping sounds
      this.stopCurrentAudio()

      // Get or synthesize the audio
      const audioBlob = await this.synthesizeSpeech(text)
      const audioUrl = this.audioCache.get(text)?.url || URL.createObjectURL(audioBlob)
      const audio = new Audio(audioUrl)

      // Store reference for potential stopping later
      this.currentAudio = audio

      // Start playback
      await audio.play()
    } catch (error) {
      console.error('Error playing speech:', error)
      throw error
    }
  }

  /**
   * Stop any currently playing audio
   * Useful for preventing overlapping sounds when new audio is requested
   */
  stopCurrentAudio(): void {
    if (this.currentAudio) {
      this.currentAudio.pause() // Stop playback
      this.currentAudio.currentTime = 0 // Reset to beginning
      this.currentAudio = null // Clear reference
    }
  }

  /**
   * Get audio URL for a given text
   * Useful for components that need the URL rather than playing directly
   * @param text - Japanese text to synthesize
   * @returns Promise<string> - URL to the audio file
   */
  async getAudioUrl(text: string): Promise<string> {
    const audioBlob = await this.synthesizeSpeech(text)
    const cached = this.audioCache.get(text)
    return cached?.url || URL.createObjectURL(audioBlob)
  }

  /**
   * Clear the audio cache and stop current playback
   * Useful when generating new content to free up memory
   * Called automatically when new numbers/dates are generated
   */
  clearCache(): void {
    // Stop any currently playing audio
    this.stopCurrentAudio()

    // Clean up object URLs to prevent memory leaks
    for (const { url } of this.audioCache.values()) {
      URL.revokeObjectURL(url)
    }
    this.audioCache.clear() // Clear the cache map
  }

  /**
   * Check if the TTS service is available
   * @returns Promise<boolean> - Whether the backend TTS service is healthy
   */
  async isServiceAvailable(): Promise<boolean> {
    try {
      const response = await fetch('/api/health')
      if (!response.ok) return false

      const health = await response.json()
      return health.status === 'healthy' && health.ttsConfigured
    } catch (error) {
      console.warn('TTS service health check failed:', error)
      return false
    }
  }
}

// ============================================================================
// SERVICE EXPORT
// ============================================================================

/**
 * Singleton instance of the TTS service
 * Import this in components to use text-to-speech functionality
 * Example: import { ttsService } from '@/services/tts'
 */
export const ttsService = new TTSService()
