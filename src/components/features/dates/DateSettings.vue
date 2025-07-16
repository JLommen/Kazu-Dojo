<!--
  DateSettings.vue - Collapsible settings panel for date/time practice
  
  This component provides a comprehensive settings interface for date/time generation:
  - Date component selection (year, month, day, hour, minute, second)
  - Time format options (12-hour vs 24-hour)
  - Reading display preferences (furigana/romaji)
  
  Features:
  - Collapsible design to save space
  - Real-time settings updates via Pinia store
  - Responsive grid layouts for component selection
  - Visual feedback for selected options
  - Persistent settings across sessions
-->
<template>
  <!-- Settings card with hover effects -->
  <div class="card-hover">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-xl font-semibold" style="color: var(--text-primary);">
        Settings
      </h3>
      <button
        @click="isOpen = !isOpen"
        class="btn-ghost flex items-center space-x-2"
      >
        <i :class="isOpen ? 'i-lucide-chevron-up' : 'i-lucide-settings'" class="w-5 h-5"></i>
        <span>{{ isOpen ? 'Hide' : 'Show' }} Settings</span>
      </button>
    </div>

    <Transition name="slide">
      <div v-if="isOpen" class="space-y-6">
        <!-- Date/Time Components -->
        <div>
          <label class="block text-sm font-medium mb-3" style="color: var(--text-secondary);">
            Date/Time Components
          </label>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
            <label
              v-for="component in dateComponents"
              :key="component.id"
              :class="[
                'flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200',
                selectedComponents.includes(component.id)
                  ? 'shadow-md'
                  : 'hover:shadow-sm'
              ]"
              :style="selectedComponents.includes(component.id)
                ? 'border-color: var(--accent-primary); background: rgba(59, 130, 246, 0.05);'
                : 'border-color: var(--border-light); background: var(--bg-primary);'
              "
            >
              <input
                type="checkbox"
                :value="component.id"
                v-model="selectedComponents"
                @change="enforceComponentOrder"
                class="sr-only"
              />
              <div class="flex items-center space-x-3">
                <div
                  :class="[
                    'w-4 h-4 rounded border-2 flex items-center justify-center',
                  ]"
                  :style="selectedComponents.includes(component.id)
                    ? 'border-color: var(--accent-primary); background: var(--accent-primary);'
                    : 'border-color: var(--border-medium); background: transparent;'
                  "
                >
                  <i
                    v-if="selectedComponents.includes(component.id)"
                    class="i-lucide-check w-3 h-3"
                    style="color: white;"
                  ></i>
                </div>
                <div>
                  <div class="font-medium" style="color: var(--text-primary);">{{ component.label }}</div>
                  <div class="text-sm" style="color: var(--text-muted);">{{ component.example }}</div>
                </div>
              </div>
            </label>
          </div>
          <p class="text-sm mt-2" style="color: var(--text-muted);">
            If you enable e.g. Year and Minute, all options in between must also be enabled.
          </p>
        </div>

        <!-- Time Format -->
        <div>
          <label class="block text-sm font-medium mb-3" style="color: var(--text-secondary);">
            Time Format
          </label>
          <div class="flex space-x-6">
            <label
              v-for="format in timeFormats"
              :key="format.value"
              :class="[
                'flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200',
                timeFormat === format.value
                  ? 'shadow-md'
                  : 'hover:shadow-sm'
              ]"
              :style="timeFormat === format.value
                ? 'border-color: var(--accent-primary); background: rgba(59, 130, 246, 0.05);'
                : 'border-color: var(--border-light); background: var(--bg-primary);'
              "
            >
              <input
                type="radio"
                :value="format.value"
                v-model="timeFormat"
                class="sr-only"
              />
              <div class="flex items-center space-x-3">
                <div
                  :class="[
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center',
                  ]"
                  :style="timeFormat === format.value
                    ? 'border-color: var(--accent-primary); background: var(--accent-primary);'
                    : 'border-color: var(--border-medium); background: transparent;'
                  "
                >
                  <div
                    v-if="timeFormat === format.value"
                    class="w-2 h-2 rounded-full"
                    style="background: white;"
                  ></div>
                </div>
                <div>
                  <div class="font-medium" style="color: var(--text-primary);">{{ format.label }}</div>
                  <div class="text-sm" style="color: var(--text-muted);">{{ format.example }}</div>
                </div>
              </div>
            </label>
          </div>
        </div>

        <!-- Reading Options -->
        <div>
          <label class="block text-sm font-medium mb-3" style="color: var(--text-secondary);">
            Reading Options
          </label>
          <div class="flex space-x-6">
            <label class="flex items-center space-x-2">
              <input
                type="checkbox"
                v-model="showFurigana"
                class="w-4 h-4 rounded transition-colors duration-200"
                style="color: var(--accent-primary); border-color: var(--border-medium);"
              />
              <span style="color: var(--text-primary);">Furigana</span>
            </label>
            <label class="flex items-center space-x-2">
              <input
                type="checkbox"
                v-model="showRomaji"
                class="w-4 h-4 rounded transition-colors duration-200"
                style="color: var(--accent-primary); border-color: var(--border-medium);"
              />
              <span style="color: var(--text-primary);">Romaji</span>
            </label>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()

// Local state - use store value
const isOpen = computed({
  get: () => settingsStore.dateSettingsOpen,
  set: (value) => {
    settingsStore.dateSettingsOpen = value
    settingsStore.saveUISettings()
  }
})

// Computed properties
const selectedComponents = computed({
  get: () => settingsStore.dateComponents,
  set: (value) => {
    settingsStore.dateComponents = value
    settingsStore.saveSettings()
  }
})

const timeFormat = computed({
  get: () => settingsStore.timeFormat,
  set: (value) => {
    settingsStore.timeFormat = value
    settingsStore.saveSettings()
  }
})

const showFurigana = computed({
  get: () => settingsStore.showDateFurigana,
  set: (value) => {
    settingsStore.showDateFurigana = value
    settingsStore.saveSettings()
  }
})

const showRomaji = computed({
  get: () => settingsStore.showDateRomaji,
  set: (value) => {
    settingsStore.showDateRomaji = value
    settingsStore.saveSettings()
  }
})

// Constants
const dateComponents = [
  { id: 'year' as const, label: 'Year', example: '2024' },
  { id: 'month' as const, label: 'Month', example: '12' },
  { id: 'day' as const, label: 'Day', example: '25' },
  { id: 'hour' as const, label: 'Hour', example: '14' },
  { id: 'minute' as const, label: 'Minute', example: '30' },
  { id: 'second' as const, label: 'Second', example: '45' }
]

const timeFormats = [
  { value: '24-hour' as const, label: '24-Hour', example: '14:30' },
  { value: '12-hour' as const, label: '12-Hour', example: '2:30 PM' }
] as const

// Methods
const enforceComponentOrder = () => {
  const componentOrder = ['year', 'month', 'day', 'hour', 'minute', 'second'] as const
  const selected = selectedComponents.value
  
  // Find the first and last selected components
  const firstSelected = componentOrder.find(comp => selected.includes(comp))
  const lastSelected = componentOrder.slice().reverse().find(comp => selected.includes(comp))
  
  if (firstSelected && lastSelected) {
    const firstIndex = componentOrder.indexOf(firstSelected)
    const lastIndex = componentOrder.indexOf(lastSelected)
    
    // Include all components between first and last
    const newSelection = componentOrder.slice(firstIndex, lastIndex + 1)
    selectedComponents.value = [...newSelection]
  }
}
</script>

<style scoped>
/* Slide transition */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
}

.slide-enter-to,
.slide-leave-from {
  opacity: 1;
  max-height: 1000px;
}
</style> 