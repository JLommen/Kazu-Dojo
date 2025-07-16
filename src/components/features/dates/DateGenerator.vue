<!--
  DateGenerator.vue - Main date/time practice interface
  
  This component provides the core date/time practice functionality:
  - Generates random dates and times based on user settings
  - Displays dates in authentic Japanese format (年, 月, 日, 時, 分, 秒)
  - Shows Japanese readings with proper day pronunciations
  - Integrates with TTS for audio pronunciation
  - Includes keyboard shortcuts (spacebar for reveal/generate, 'z' for audio)
  
  Features:
  - Responsive design with smooth animations
  - Dynamic date formatting based on selected components
  - Proper Japanese day readings (1日 = ついたち, 2日 = ふつか, etc.)
  - Audio playback with fallback speech synthesis
  - 12-hour and 24-hour time format support
-->
<template>
  <div class="space-y-8">
    <!-- Main date display card with hover effects -->
    <div class="card-hover">
      <div class="text-center">
        <h3 class="text-2xl font-semibold mb-6" style="color: var(--text-primary);">
          Date/Time Display
        </h3>
        
        <!-- Large date display with dynamic styling and animations -->
        <div class="mb-6">
          <Transition name="date-change" mode="out-in">
            <div 
              :key="formattedDate" 
              class="text-5xl font-bold rounded-xl p-8 border-2 transition-all duration-300"
              :class="{ 'opacity-75': isRevealed }"
              :style="isRevealed 
                ? 'color: var(--accent-primary); background: var(--bg-secondary); border-color: var(--border-light);' 
                : 'color: var(--accent-primary); background: var(--bg-primary); border-color: var(--border-light);'"
            >
              {{ formattedDate || 'Click Generate to start' }}
            </div>
          </Transition>
        </div>

        <!-- Japanese reading display (furigana and romaji) -->
        <Transition name="fade">
          <div v-if="isRevealed && reading" class="mb-6">
            <div class="rounded-xl p-6 border transition-all duration-300" style="background: rgba(59, 130, 246, 0.05); border-color: rgba(59, 130, 246, 0.2);">
              <!-- Furigana -->
              <div v-if="settings.showFurigana" class="mb-4">
                <div class="text-2xl font-medium" style="color: var(--text-primary);">
                  {{ reading.furigana }}
                </div>
              </div>
              
              <!-- Romaji -->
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
            @click="generateDate"
            :disabled="isGenerating"
            class="btn-primary flex items-center space-x-2 min-w-fit"
          >
            <i class="i-lucide-calendar w-5 h-5" :class="{ 'animate-spin': isGenerating }"></i>
            <span>{{ isGenerating ? 'Generating...' : 'Generate Date/Time' }}</span>
          </button>
          
          <button
            v-if="currentDate && !isRevealed"
            @click="revealReading"
            :disabled="isLoadingReading"
            class="btn-secondary flex items-center space-x-2 min-w-fit"
          >
            <i class="i-lucide-eye w-5 h-5"></i>
            <span>{{ isLoadingReading ? 'Loading...' : 'Reveal Reading' }}</span>
          </button>

          <button
            v-if="isRevealed && currentDate"
            @click="playAudio"
            class="btn-secondary flex items-center space-x-2 min-w-fit"
          >
            <i class="i-lucide-volume-2 w-5 h-5"></i>
            <span>Play Audio</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Collapsible settings panel for date/time generation preferences -->
    <DateSettings />
  </div>
</template>

<script setup lang="ts">
// ============================================================================
// IMPORTS
// ============================================================================

import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { generateRandomDate, formatDateForDisplay, convertDateToJapanese } from '@/utils/formatters'
import type { DateReading } from '@/types'
import DateSettings from './DateSettings.vue'
import { ttsService } from '@/services/tts'

// ============================================================================
// STORE & STATE MANAGEMENT
// ============================================================================

const settingsStore = useSettingsStore()

// Core reactive state for date display and interaction
const currentDate = ref<Date | null>(null) // Raw date object
const formattedDate = ref('') // Formatted display value (e.g., "2024年3月15日")
const reading = ref<DateReading | null>(null) // Japanese reading data (furigana, romaji)
const isRevealed = ref(false) // Whether the reading is currently shown
const isGenerating = ref(false) // Loading state for date generation
const isLoadingReading = ref(false) // Loading state for reading generation

// Computed properties
const settings = computed(() => settingsStore.dateSettings) // Current date settings



// ============================================================================
// CORE METHODS
// ============================================================================

/**
 * Generate a new random date/time for practice
 * Creates dates based on user's selected components (year, month, day, etc.)
 * Clears TTS cache and resets reading state
 */
const generateDate = async () => {
  // Set loading state and reset reading
  isGenerating.value = true
  isRevealed.value = false
  reading.value = null
  
  // Clear TTS cache when generating new content to free memory
  ttsService.clearCache()
  
  try {
    // Generate random date based on selected components
    const date = generateRandomDate(settings.value.components)
    currentDate.value = date
    
    // Format date for display using user's preferences
    formattedDate.value = formatDateForDisplay(
      date,
      settings.value.components,
      settings.value.timeFormat
    )
    
  } catch (error) {
    console.error('Error generating date:', error)
  } finally {
    isGenerating.value = false
  }
}

/**
 * Reveal the Japanese reading for the current date/time
 * Generates furigana and romaji readings with proper day pronunciations
 */
const revealReading = async () => {
  if (!currentDate.value || isRevealed.value) return
  
  isLoadingReading.value = true
  
  try {
    // Extract date components for reading generation
    const dateData = {
      year: currentDate.value.getFullYear(),
      month: currentDate.value.getMonth() + 1,
      day: currentDate.value.getDate(),
      hour: currentDate.value.getHours(),
      minute: currentDate.value.getMinutes(),
      second: currentDate.value.getSeconds()
    }
    
    // Generate Japanese reading with proper day pronunciations
    const readingResult = convertDateToJapanese(dateData, settings.value.components)
    reading.value = readingResult
    isRevealed.value = true
  } catch (error) {
    console.error('Error revealing reading:', error)
  } finally {
    isLoadingReading.value = false
  }
}

/**
 * Play audio pronunciation of the current date/time
 * Uses TTS service with fallback to browser speech synthesis
 * Prefers furigana for better Japanese pronunciation
 */
const playAudio = async () => {
  if (!currentDate.value) return
  
  // Use furigana (hiragana) for better TTS pronunciation instead of romaji
  const textToSpeak = reading.value?.furigana || formattedDate.value
  
  try {
    await ttsService.playSpeech(textToSpeak)
  } catch (error) {
    console.error('Error playing audio:', error)
    // Fallback to browser speech synthesis if TTS service fails
    try {
      // Stop any currently playing speech synthesis
      speechSynthesis.cancel()
      
      const utterance = new SpeechSynthesisUtterance()
      // Also use furigana for fallback speech synthesis
      utterance.text = reading.value?.furigana || formattedDate.value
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
 * - Spacebar: Reveal reading or generate new date
 * - 'Z' key: Play audio pronunciation
 */
const handleKeyPress = (event: KeyboardEvent) => {
  // Handle spacebar (keyCode 32 or key ' ')
  if (event.code === 'Space' || event.key === ' ') {
    event.preventDefault() // Prevent page scrolling
    
    if (!isRevealed.value && currentDate.value) {
      // If reading not revealed, reveal it
      revealReading()
    } else if (!isGenerating.value) {
      // If reading is revealed or no date, generate new date
      generateDate()
    }
  }
  // Handle 'z' key for audio playback
  else if (event.code === 'KeyZ' || event.key === 'z' || event.key === 'Z') {
    event.preventDefault()
    
    if (isRevealed.value && currentDate.value) {
      // Play audio if reading is revealed
      playAudio()
    }
  }
}

// ============================================================================
// COMPONENT LIFECYCLE
// ============================================================================

/**
 * Initialize component on mount
 * Generate initial date and set up keyboard listeners
 */
onMounted(() => {
  generateDate() // Start with a date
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
/* Transition animations */
.date-change-enter-active,
.date-change-leave-active {
  transition: all 0.3s ease;
}

.date-change-enter-from {
  opacity: 0;
  transform: scale(0.9);
}

.date-change-leave-to {
  opacity: 0;
  transform: scale(1.1);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Ruby styling for better furigana display */
ruby {
  ruby-position: under;
}

rt {
  font-size: 0.6em;
  line-height: 1.2;
}
</style> 