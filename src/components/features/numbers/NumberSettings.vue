<!--
  NumberSettings.vue - Collapsible settings panel for number practice
  
  This component provides a comprehensive settings interface for number generation:
  - Digit range selection with dual-range slider
  - Number format options (Japanese, Western, etc.)
  - Japanese counter selection for realistic practice
  - Reading display preferences (furigana/romaji)
  
  Features:
  - Collapsible design to save space
  - Real-time settings updates via Pinia store
  - Responsive grid layouts
  - Visual feedback for selected options
  - Persistent settings across sessions
-->
<template>
  <!-- Settings card with hover effects -->
  <div class="card-hover">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-xl font-semibold" style="color: var(--text-primary)">Settings</h3>
      <button @click="isOpen = !isOpen" class="btn-ghost flex items-center space-x-2">
        <i :class="isOpen ? 'i-lucide-chevron-up' : 'i-lucide-settings'" class="w-5 h-5"></i>
        <span>{{ isOpen ? 'Hide' : 'Show' }} Settings</span>
      </button>
    </div>

    <!-- Animated collapsible content -->
    <Transition name="slide">
      <div v-if="isOpen" class="space-y-6">
        <!-- Digit range selection with dual-range slider -->
        <div>
          <label class="block text-sm font-medium mb-3" style="color: var(--text-secondary)">
            Number of Digits:
            <span class="font-bold" style="color: var(--accent-primary)"
              >{{ digitRange[0] }} - {{ digitRange[1] }}</span
            >
          </label>

          <!-- Custom dual-range slider for min/max digit selection -->
          <div class="range-slider-container">
            <input
              type="range"
              :min="1"
              :max="16"
              :value="digitRange[0]"
              @input="updateMinDigits"
              :class="[
                'range-slider range-slider-min',
                { hidden: digitRange[0] === digitRange[1] },
              ]"
            />
            <input
              type="range"
              :min="1"
              :max="16"
              :value="digitRange[1]"
              @input="updateMaxDigits"
              class="range-slider range-slider-max"
            />
            <div class="range-track">
              <div
                class="range-fill"
                :style="`left: ${((digitRange[0] - 1) / 15) * 100}%; right: ${100 - ((digitRange[1] - 1) / 15) * 100}%;`"
              ></div>
            </div>
            <!-- Removed range labels for cleaner look -->
          </div>

          <p class="text-sm mt-3" style="color: var(--text-muted)">
            The app will choose a random digit count in this range.
          </p>
        </div>

        <!-- Number format selection (Japanese, Western, etc.) -->
        <div>
          <label class="block text-sm font-medium mb-3" style="color: var(--text-secondary)">
            Number Format
          </label>
          <div class="grid grid-cols-2 gap-3">
            <label
              v-for="format in formatOptions"
              :key="format.value"
              :class="[
                'flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200',
                numberFormat === format.value ? 'shadow-md' : 'hover:shadow-sm',
              ]"
              :style="
                numberFormat === format.value
                  ? 'border-color: var(--accent-primary); background: rgba(59, 130, 246, 0.05);'
                  : 'border-color: var(--border-light); background: var(--bg-primary);'
              "
            >
              <input type="radio" :value="format.value" v-model="numberFormat" class="sr-only" />
              <div class="flex items-center space-x-3">
                <div
                  :class="['w-4 h-4 rounded-full border-2 flex items-center justify-center']"
                  :style="
                    numberFormat === format.value
                      ? 'border-color: var(--accent-primary); background: var(--accent-primary);'
                      : 'border-color: var(--border-medium); background: transparent;'
                  "
                >
                  <div
                    v-if="numberFormat === format.value"
                    class="w-2 h-2 rounded-full"
                    style="background: white"
                  ></div>
                </div>
                <div>
                  <div class="font-medium" style="color: var(--text-primary)">
                    {{ format.label }}
                  </div>
                  <div class="text-sm" style="color: var(--text-muted)">{{ format.example }}</div>
                </div>
              </div>
            </label>
          </div>
        </div>

        <!-- Japanese counter selection for realistic practice -->
        <div>
          <label class="block text-sm font-medium mb-3" style="color: var(--text-secondary)">
            Counters (Optional)
          </label>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <label
              v-for="counter in availableCounters"
              :key="counter.id"
              :class="[
                'flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200',
                selectedCounters.includes(counter.id) ? 'shadow-md' : 'hover:shadow-sm',
              ]"
              :style="
                selectedCounters.includes(counter.id)
                  ? 'border-color: var(--accent-primary); background: rgba(59, 130, 246, 0.05);'
                  : 'border-color: var(--border-light); background: var(--bg-primary);'
              "
            >
              <input
                type="checkbox"
                :value="counter.id"
                v-model="selectedCounters"
                class="sr-only"
              />
              <div class="flex items-center space-x-3">
                <div
                  :class="['w-4 h-4 rounded border-2 flex items-center justify-center']"
                  :style="
                    selectedCounters.includes(counter.id)
                      ? 'border-color: var(--accent-primary); background: var(--accent-primary);'
                      : 'border-color: var(--border-medium); background: transparent;'
                  "
                >
                  <i
                    v-if="selectedCounters.includes(counter.id)"
                    class="i-lucide-check w-3 h-3"
                    style="color: white"
                  ></i>
                </div>
                <div>
                  <div class="font-medium" style="color: var(--text-primary)">
                    {{ counter.kanji }} ({{ counter.romaji }})
                  </div>
                  <div class="text-sm" style="color: var(--text-muted)">{{ counter.english }}</div>
                </div>
              </div>
            </label>
          </div>
          <p class="text-sm mt-2" style="color: var(--text-muted)">
            If any counter is enabled, a random count is generated with that counter.
          </p>
        </div>

        <!-- Reading display preferences (furigana/romaji) -->
        <div>
          <label class="block text-sm font-medium mb-3" style="color: var(--text-secondary)">
            Reading Options
          </label>
          <div class="flex space-x-6">
            <label class="flex items-center space-x-2">
              <input
                type="checkbox"
                v-model="showFurigana"
                class="w-4 h-4 rounded transition-colors duration-200"
                style="color: var(--accent-primary); border-color: var(--border-medium)"
              />
              <span style="color: var(--text-primary)">Furigana</span>
            </label>
            <label class="flex items-center space-x-2">
              <input
                type="checkbox"
                v-model="showRomaji"
                class="w-4 h-4 rounded transition-colors duration-200"
                style="color: var(--accent-primary); border-color: var(--border-medium)"
              />
              <span style="color: var(--text-primary)">Romaji</span>
            </label>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
// ============================================================================
// IMPORTS
// ============================================================================

import { ref, computed } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { AVAILABLE_COUNTERS } from '@/utils/formatters'

// ============================================================================
// STORE & STATE MANAGEMENT
// ============================================================================

const settingsStore = useSettingsStore()

// ============================================================================
// COMPUTED PROPERTIES (TWO-WAY BINDING WITH STORE)
// ============================================================================

/**
 * Collapsible state - controls whether settings panel is open
 * Automatically saves UI state to localStorage
 */
const isOpen = computed({
  get: () => settingsStore.numberSettingsOpen,
  set: (value) => {
    settingsStore.numberSettingsOpen = value
    settingsStore.saveUISettings()
  },
})

/**
 * Digit range for number generation [min, max]
 * Controls the range of digits in generated numbers
 */
const digitRange = computed({
  get: () => settingsStore.digitRange,
  set: (value) => {
    settingsStore.digitRange = value
    settingsStore.saveSettings()
  },
})

/**
 * Number formatting style (Japanese, Western, etc.)
 * Controls how numbers are displayed
 */
const numberFormat = computed({
  get: () => settingsStore.numberFormat,
  set: (value) => {
    settingsStore.numberFormat = value
    settingsStore.saveSettings()
  },
})

/**
 * Selected Japanese counters for practice
 * When enabled, generates numbers with counters (e.g., 5人, 3本)
 */
const selectedCounters = computed({
  get: () => settingsStore.selectedCounters,
  set: (value) => {
    settingsStore.selectedCounters = value
    settingsStore.saveSettings()
  },
})

/**
 * Whether to show hiragana readings (furigana)
 * Controls furigana display in reading results
 */
const showFurigana = computed({
  get: () => settingsStore.showFurigana,
  set: (value) => {
    settingsStore.showFurigana = value
    settingsStore.saveSettings()
  },
})

/**
 * Whether to show romanized readings (romaji)
 * Controls romaji display in reading results
 */
const showRomaji = computed({
  get: () => settingsStore.showRomaji,
  set: (value) => {
    settingsStore.showRomaji = value
    settingsStore.saveSettings()
  },
})

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

/**
 * Available number format options with examples
 * Used to populate the format selection radio buttons
 */
const formatOptions = [
  { value: 'jpn', label: 'Japanese Notation', example: '1万2345' },
  { value: 'fours', label: 'Groups of 4', example: '1234 5678' },
  { value: 'west', label: 'Western Grouping', example: '1,234,567' },
  { value: 'none', label: 'No Grouping', example: '1234567' },
]

/**
 * Available Japanese counters for practice
 * Imported from formatters utility
 */
const availableCounters = AVAILABLE_COUNTERS

// ============================================================================
// METHODS
// ============================================================================

/**
 * Update minimum digit range from slider input
 * Allows equal values and creates split handles when dragging
 */
const updateMinDigits = (event: Event) => {
  const value = parseInt((event.target as HTMLInputElement).value)
  const maxValue = digitRange.value[1]

  // Allow equal values, but ensure min doesn't exceed max
  if (value > maxValue) {
    // If min exceeds max, set both to the new value
    digitRange.value = [value, value]
    // Update both slider values
    ;(event.target as HTMLInputElement).value = value.toString()
    const maxSlider = document.querySelector('.range-slider-max') as HTMLInputElement
    if (maxSlider) maxSlider.value = value.toString()
  } else {
    digitRange.value = [value, maxValue]
  }
}

/**
 * Update maximum digit range from slider input
 * Allows equal values and creates split handles when dragging
 */
const updateMaxDigits = (event: Event) => {
  const value = parseInt((event.target as HTMLInputElement).value)
  const minValue = digitRange.value[0]

  // Allow equal values, but ensure max doesn't fall below min
  if (value < minValue) {
    // If max falls below min, set both to the new value
    digitRange.value = [value, value]
    // Update both slider values
    ;(event.target as HTMLInputElement).value = value.toString()
    const minSlider = document.querySelector('.range-slider-min') as HTMLInputElement
    if (minSlider) minSlider.value = value.toString()
  } else {
    digitRange.value = [minValue, value]
  }
}
</script>

<style scoped>
/* Dual Range Slider Styles */
.range-slider-container {
  position: relative;
  margin: 1rem 0;
  padding: 1rem 0;
}

.range-slider {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100%;
  height: 8px;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  outline: none;
  pointer-events: none;
}

.range-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--accent-primary);
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  pointer-events: all;
  transition: all 0.2s ease;
}

.range-slider::-webkit-slider-thumb:hover {
  background: #2563eb;
  transform: scale(1.1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.range-slider::-webkit-slider-thumb:active {
  background: #1d4ed8;
  transform: scale(1.05);
}

.range-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--accent-primary);
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  pointer-events: all;
  transition: all 0.2s ease;
}

.range-slider::-moz-range-thumb:hover {
  background: #2563eb;
  transform: scale(1.1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.range-slider::-moz-range-thumb:active {
  background: #1d4ed8;
  transform: scale(1.05);
}

.range-slider::-webkit-slider-track {
  background: transparent;
}

.range-slider::-moz-range-track {
  background: transparent;
  border: none;
}

.range-track {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100%;
  height: 8px;
  background: var(--border-light);
  border-radius: 4px;
}

.range-fill {
  position: absolute;
  top: 0;
  height: 100%;
  background: var(--accent-primary);
  border-radius: 4px;
  transition: all 0.2s ease;
}

.range-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.range-slider-max {
  z-index: 2;
}

.range-slider-min {
  z-index: 1;
}

/* Hide min slider when values are equal */
.range-slider-min.hidden {
  opacity: 0;
  pointer-events: none;
}

/* Slide transition */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Mobile optimizations */
@media (max-width: 768px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .range-slider::-webkit-slider-thumb {
    width: 24px;
    height: 24px;
  }

  .range-slider::-moz-range-thumb {
    width: 24px;
    height: 24px;
  }
}
</style>
