<!--
  NumberGenerator.vue - Main number practice interface
  
  This component provides the core number practice functionality:
  - Generates random numbers based on user settings
  - Supports both regular numbers and Japanese counters
  - Displays Japanese readings (furigana/romaji) when revealed
  - Integrates with TTS for audio pronunciation
  - Includes keyboard shortcuts (spacebar for reveal/generate, 'z' for audio)
  
  Features:
  - Responsive design with smooth animations
  - Dynamic formatting based on user preferences
  - Counter mode for realistic Japanese practice
  - Audio playback with fallback speech synthesis
-->
<template>
  <div class="space-y-8">
    <!-- Main number display card with hover effects -->
    <div class="card-hover">
      <div class="text-center">
        <h3 class="text-2xl font-semibold mb-6" style="color: var(--text-primary);">
          Number Display
        </h3>
        
        <!-- Large number display with dynamic styling and animations -->
        <div class="mb-6">
          <Transition name="number-change" mode="out-in">
            <div 
              :key="currentNumber" 
              class="text-6xl font-bold rounded-xl p-8 border-2 transition-all duration-300"
              :class="{ 'opacity-75': isRevealed }"
              :style="isRevealed 
                ? 'color: var(--accent-primary); background: var(--bg-secondary); border-color: var(--border-light);' 
                : 'color: var(--accent-primary); background: var(--bg-primary); border-color: var(--border-light);'"
            >
              {{ formattedNumber || 'Click Generate to start' }}
            </div>
          </Transition>
        </div>

        <!-- Japanese reading display (furigana and romaji) -->
        <Transition name="fade">
          <div v-if="isRevealed && reading" class="mb-6">
            <div class="rounded-xl p-6 border transition-all duration-300" style="background: rgba(59, 130, 246, 0.05); border-color: rgba(59, 130, 246, 0.2);">
              <!-- Hiragana reading (furigana) - toggleable via settings -->
              <div v-if="settings.showFurigana" class="mb-4">
                <div class="text-2xl font-medium" style="color: var(--text-primary);">
                  {{ reading.furigana }}
                </div>
              </div>
              
              <!-- Romanized reading (romaji) - toggleable via settings -->
              <div v-if="settings.showRomaji">
                <div class="text-xl font-medium" style="color: var(--text-secondary);">
                  {{ reading.romaji }}
                </div>
              </div>
            </div>
          </div>
        </Transition>

        <!-- Action buttons with responsive layout and loading states -->
        <div class="flex flex-wrap justify-center gap-3 sm:gap-4">
          <button
            @click="generateNumber"
            :disabled="isGenerating"
            class="btn-primary flex items-center space-x-2 min-w-fit"
          >
            <i class="i-lucide-refresh-cw w-5 h-5" :class="{ 'animate-spin': isGenerating }"></i>
            <span>{{ isGenerating ? 'Generating...' : 'Generate Number' }}</span>
          </button>
          
          <button
            v-if="currentNumber && !isRevealed"
            @click="revealReading"
            :disabled="isLoadingReading"
            class="btn-secondary flex items-center space-x-2 min-w-fit"
          >
            <i class="i-lucide-eye w-5 h-5"></i>
            <span>{{ isLoadingReading ? 'Loading...' : 'Reveal Reading' }}</span>
          </button>

          <button
            v-if="isRevealed && (currentNumber || (isCounterMode && lastCounter))"
            @click="playAudio"
            class="btn-secondary flex items-center space-x-2 min-w-fit"
          >
            <i class="i-lucide-volume-2 w-5 h-5"></i>
            <span>Play Audio</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Collapsible settings panel for number generation preferences -->
    <NumberSettings />
  </div>
</template>

<script setup lang="ts">
// ============================================================================
// IMPORTS
// ============================================================================

import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { 
  getFormatFunction, 
  generateRandomNumber, 
  convertNumberToJapanese, 
  convertCounter,
  AVAILABLE_COUNTERS 
} from '@/utils/formatters'
import type { NumberReading } from '@/types'
import NumberSettings from './NumberSettings.vue'
import { ttsService } from '@/services/tts'

// ============================================================================
// STORE & STATE MANAGEMENT
// ============================================================================

const settingsStore = useSettingsStore()

// Core reactive state for number display and interaction
const currentNumber = ref('') // Raw number value (e.g., "1234")
const formattedNumber = ref('') // Formatted display value (e.g., "1,234" or "千二百三十四")
const reading = ref<NumberReading | null>(null) // Japanese reading data (furigana, romaji)
const isRevealed = ref(false) // Whether the reading is currently shown
const isGenerating = ref(false) // Loading state for number generation
const isLoadingReading = ref(false) // Loading state for reading generation

// Counter mode state (for Japanese counters like 人, 本, 枚, etc.)
const isCounterMode = ref(false) // Whether we're in counter mode
const lastCounter = ref('') // Last used counter type (e.g., "人")
const lastCount = ref('') // Last count value (e.g., "5")
const lastCounterKanji = ref('') // Last counter kanji (e.g., "五人")

// Computed properties
const settings = computed(() => settingsStore.numberSettings) // Current number settings



// ============================================================================
// CORE METHODS
// ============================================================================

/**
 * Generate a new random number or counter for practice
 * Handles both regular numbers and Japanese counters based on settings
 * Clears TTS cache and resets reading state
 */
const generateNumber = async () => {
  // Set loading state and reset reading
  isGenerating.value = true
  isRevealed.value = false
  reading.value = null
  
  // Clear TTS cache when generating new content to free memory
  ttsService.clearCache()
  
  try {
    const [minDigits, maxDigits] = settings.value.digitRange
    const enabledCounters = settings.value.counters
    
    if (enabledCounters.length === 0) {
      // Normal number mode - generate random number within digit range
      isCounterMode.value = false
      const randomNumber = generateRandomNumber(minDigits, maxDigits)
      currentNumber.value = randomNumber
      
      // Apply user's preferred formatting (Japanese, Western, etc.)
      const formatter = getFormatFunction(settings.value.format)
      formattedNumber.value = formatter(randomNumber)
    } else {
      // Counter mode - generate number with Japanese counter
      isCounterMode.value = true
      const randomCount = Math.floor(Math.random() * Math.pow(10, maxDigits)) || 1
      const randomUnit = enabledCounters[Math.floor(Math.random() * enabledCounters.length)]
      
      // Get counter reading (e.g., "五人" for 5 people)
      const counterReading = convertCounter(randomCount, randomUnit)
      
      lastCounterKanji.value = counterReading.kanji
      lastCount.value = randomCount.toString()
      lastCounter.value = randomUnit
      
      // Format the number with counter (e.g., "5人" or "五人")
      const formatter = getFormatFunction(settings.value.format)
      const numericPart = lastCount.value
      const suffix = lastCounterKanji.value.replace(/[\d万億兆]+/g, '') // Remove numeric parts, keep counter
      formattedNumber.value = `${formatter(numericPart)}${suffix}`
      
      currentNumber.value = lastCount.value
    }
  } catch (error) {
    console.error('Error generating number:', error)
  } finally {
    isGenerating.value = false
  }
}

/**
 * Reveal the Japanese reading for the current number or counter
 * Generates furigana and romaji readings based on current content
 */
const revealReading = async () => {
  if (!currentNumber.value || isRevealed.value) return
  
  isLoadingReading.value = true
  
  try {
    let readingResult: NumberReading
    
    if (isCounterMode.value && lastCounter.value) {
      // Generate reading for counter (e.g., "五人" -> "ごにん")
      readingResult = convertCounter(parseInt(lastCount.value), lastCounter.value)
    } else {
      // Generate reading for regular number (e.g., "1234" -> "せんにひゃくさんじゅうよん")
      readingResult = convertNumberToJapanese(parseInt(currentNumber.value))
    }
    
    reading.value = readingResult
    isRevealed.value = true
  } catch (error) {
    console.error('Error revealing reading:', error)
  } finally {
    isLoadingReading.value = false
  }
}

/**
 * Play audio pronunciation of the current number or counter
 * Uses TTS service with fallback to browser speech synthesis
 */
const playAudio = async () => {
  if (!currentNumber.value && !(isCounterMode.value && lastCounter.value)) return
  
  let textToSpeak: string
  
  if (isCounterMode.value && lastCounter.value) {
    // For counters, use the furigana reading if available, otherwise use count + unit
    textToSpeak = reading.value?.furigana || `${lastCount.value} ${lastCounter.value}`
  } else {
    // For numbers, use the furigana reading if available, otherwise use the number
    textToSpeak = reading.value?.furigana || currentNumber.value
  }
  
  try {
    await ttsService.playSpeech(textToSpeak)
  } catch (error) {
    console.error('Error playing audio:', error)
    // Fallback to browser speech synthesis if TTS service fails
    try {
      // Stop any currently playing speech synthesis
      speechSynthesis.cancel()
      
      const utterance = new SpeechSynthesisUtterance()
      // Also use furigana for fallback if available
      utterance.text = isCounterMode.value && lastCounter.value 
        ? (reading.value?.furigana || `${lastCount.value} ${lastCounter.value}`)
        : (reading.value?.furigana || currentNumber.value)
      utterance.lang = 'ja-JP'
      utterance.rate = 0.8
      
      speechSynthesis.speak(utterance)
    } catch (fallbackError) {
      console.error('Fallback speech synthesis also failed:', fallbackError)
    }
  }
}

// ============================================================================
// KEYBOARD SHORTCUTS
// ============================================================================

/**
 * Handle keyboard shortcuts for better user experience
 * - Spacebar: Reveal reading or generate new number
 * - 'Z' key: Play audio pronunciation
 */
const handleKeyPress = (event: KeyboardEvent) => {
  // Handle spacebar (keyCode 32 or key ' ')
  if (event.code === 'Space' || event.key === ' ') {
    event.preventDefault() // Prevent page scrolling
    
    if (!isRevealed.value && currentNumber.value) {
      // If reading not revealed, reveal it
      revealReading()
    } else if (!isGenerating.value) {
      // If reading is revealed or no number, generate new number
      generateNumber()
    }
  }
  // Handle 'z' key for audio playback
  else if (event.code === 'KeyZ' || event.key === 'z' || event.key === 'Z') {
    event.preventDefault()
    
    if (isRevealed.value && currentNumber.value) {
      // Play audio if reading is revealed
      playAudio()
    }
  }
}

// ============================================================================
// REACTIVE WATCHERS & LIFECYCLE
// ============================================================================

/**
 * Watch for format setting changes and re-format current number
 * Ensures display updates when user changes number format preference
 */
watch(() => settings.value.format, () => {
  if (currentNumber.value) {
    if (isCounterMode.value) {
      // Re-format counter with new format setting
      const formatter = getFormatFunction(settings.value.format)
      const numericPart = lastCount.value
      const suffix = lastCounterKanji.value.replace(/[\d万億兆]+/g, '')
      formattedNumber.value = `${formatter(numericPart)}${suffix}`
    } else {
      // Re-format regular number with new format setting
      const formatter = getFormatFunction(settings.value.format)
      formattedNumber.value = formatter(currentNumber.value)
    }
  }
})

// ============================================================================
// COMPONENT LIFECYCLE
// ============================================================================

/**
 * Initialize component on mount
 * Generate initial number and set up keyboard listeners
 */
onMounted(() => {
  generateNumber() // Start with a number
  // Add keyboard event listener for shortcuts
  window.addEventListener('keydown', handleKeyPress)
})

/**
 * Cleanup on component unmount
 * Remove keyboard event listener to prevent memory leaks
 */
onUnmounted(() => {
  // Remove keyboard event listener
  window.removeEventListener('keydown', handleKeyPress)
})
</script>

<style scoped>
/* ============================================================================
   TRANSITION ANIMATIONS
   ============================================================================ */

/* Number change animation - smooth scale and opacity transitions */
.number-change-enter-active,
.number-change-leave-active {
  transition: all 0.3s ease;
}

.number-change-enter-from {
  opacity: 0;
  transform: scale(0.9); /* Start slightly smaller */
}

.number-change-leave-to {
  opacity: 0;
  transform: scale(1.1); /* End slightly larger */
}

/* Fade animation for reading display */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ============================================================================
   FURIGANA STYLING
   ============================================================================ */

/* Ruby styling for better furigana display */
ruby {
  ruby-position: under; /* Position furigana below kanji */
}

rt {
  font-size: 0.6em; /* Smaller font for furigana */
  line-height: 1.2; /* Tighter line height */
}
</style> 