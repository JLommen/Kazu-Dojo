// ============================================================================
// TYPESCRIPT INTERFACES
// ============================================================================

/**
 * Request structure for Google Text-to-Speech API
 * Defines the format for sending TTS requests to Google's service
 */
interface TTSRequest {
  input: {
    text: string // The text to convert to speech
  }
  voice: {
    languageCode: string // Language code (e.g., 'ja-JP' for Japanese)
    name: string // Specific voice name (e.g., 'ja-JP-Wavenet-D' for male Japanese voice)
  }
  audioConfig: {
    audioEncoding: string // Audio format (e.g., 'MP3')
    speakingRate: number // Speed of speech (0.25 to 4.0, where 1.0 is normal speed)
  }
}

/**
 * Response structure from Google Text-to-Speech API
 * Contains the synthesized audio data
 */
interface TTSResponse {
  audioContent: string // Base64-encoded audio data
}

/**
 * Text-to-Speech Service for Japanese pronunciation
 * Handles Google TTS API integration with caching, rate limiting, and audio management
 * Provides high-quality Japanese speech synthesis for the learning app
 */
class TTSService {
  // Google Cloud API key for TTS service access
  private apiKey: string
  
  // Rate limiting: track when we last made an API call
  private lastCallTime: number = 0
  
  // Cooldown period between API calls (3 seconds to match Go backend)
  private cooldownMs: number = 3000
  
  // Cache for audio blobs to avoid re-synthesizing the same text
  private audioCache: Map<string, { blob: Blob; url: string }> = new Map()
  
  // Reference to currently playing audio element (for stopping playback)
  private currentAudio: HTMLAudioElement | null = null

  /**
   * Initialize the TTS service
   * Loads the Google API key from environment variables
   */
  constructor() {
    // Get API key from Vite environment variables
    this.apiKey = import.meta.env.VITE_GOOGLE_API_KEY || ''
    
    // Warn if API key is missing (app will still work with fallback speech synthesis)
    if (!this.apiKey) {
      console.warn('Google API key not found. Please set VITE_GOOGLE_API_KEY in your .env file')
    }
  }

  /**
   * Make a direct call to Google Text-to-Speech API
   * Handles rate limiting and converts the response to audio buffer
   * @param text - Japanese text to synthesize
   * @returns Promise<ArrayBuffer> - Raw audio data
   */
  private async makeTTSCall(text: string): Promise<ArrayBuffer> {
    // Ensure API key is configured
    if (!this.apiKey) {
      throw new Error('Google API key not configured')
    }

    // Rate limiting: prevent too many API calls
    const now = Date.now()
    if (now - this.lastCallTime < this.cooldownMs) {
      const remaining = this.cooldownMs - (now - this.lastCallTime)
      throw new Error(`Rate limit: please wait ${Math.ceil(remaining / 1000)} seconds between TTS requests`)
    }

    // Prepare request body for Google TTS API
    const requestBody: TTSRequest = {
      input: {
        text: text // Japanese text to convert to speech
      },
      voice: {
        languageCode: 'ja-JP', // Japanese language
        name: 'ja-JP-Wavenet-D' // High-quality male Japanese voice
      },
      audioConfig: {
        audioEncoding: 'MP3', // MP3 format for good quality and compatibility
        speakingRate: 0.8 // Slightly slower than normal for better pronunciation
      }
    }

    // Make HTTP request to Google TTS API
    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      }
    )

    // Handle API errors
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`TTS API error: ${response.status} - ${errorText}`)
    }

    // Parse the API response
    const ttsResponse: TTSResponse = await response.json()
    
    // Convert base64 audio content to binary data
    const binaryString = atob(ttsResponse.audioContent) // Decode base64
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i) // Convert to byte array
    }

    // Update rate limiting timestamp and return audio buffer
    this.lastCallTime = now
    return bytes.buffer
  }

  /**
   * Synthesize speech from text with caching
   * Returns cached audio if available, otherwise calls Google TTS API
   * @param text - Japanese text to synthesize
   * @returns Promise<Blob> - Audio blob ready for playback
   */
  async synthesizeSpeech(text: string): Promise<Blob> {
    // Check if we already have this text cached
    const cached = this.audioCache.get(text)
    if (cached) {
      return cached.blob // Return cached audio to avoid API calls
    }

    // Synthesize new audio via Google TTS API
    const audioBuffer = await this.makeTTSCall(text)
    const blob = new Blob([audioBuffer], { type: 'audio/mpeg' })
    
    // Cache the result for future use
    const url = URL.createObjectURL(blob)
    this.audioCache.set(text, { blob, url })
    
    return blob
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