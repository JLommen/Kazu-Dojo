import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { NumberSettings, DateSettings, AppSettings } from '@/types'

export const useSettingsStore = defineStore('settings', () => {
  // Number settings
  const digitRange = ref<[number, number]>([1, 16])
  const numberFormat = ref<'jpn' | 'fours' | 'west' | 'none'>('jpn')
  const selectedCounters = ref<string[]>([])
  const showFurigana = ref(true)
  const showRomaji = ref(true)

  // Date settings
  const dateComponents = ref<('year' | 'month' | 'day' | 'hour' | 'minute' | 'second')[]>(['year', 'month', 'day'])
  const timeFormat = ref<'12-hour' | '24-hour'>('24-hour')
  const showDateFurigana = ref(true)
  const showDateRomaji = ref(true)

  // UI settings
  const numberSettingsOpen = ref(true) // Start with settings open
  const dateSettingsOpen = ref(true) // Start with settings open

  // App settings
  const theme = ref<'light' | 'dark' | 'auto'>('auto')
  const language = ref<'en' | 'ja'>('en')
  const soundEnabled = ref(true)

  // Computed properties
  const numberSettings = computed<NumberSettings>(() => ({
    digitRange: digitRange.value,
    format: numberFormat.value,
    counters: selectedCounters.value,
    showFurigana: showFurigana.value,
    showRomaji: showRomaji.value
  }))

  const dateSettings = computed<DateSettings>(() => ({
    components: dateComponents.value,
    timeFormat: timeFormat.value,
    showFurigana: showDateFurigana.value,
    showRomaji: showDateRomaji.value
  }))

  const appSettings = computed<AppSettings>(() => ({
    number: numberSettings.value,
    date: dateSettings.value,
    theme: theme.value,
    language: language.value,
    soundEnabled: soundEnabled.value
  }))

  // Actions
  const loadSettings = () => {
    try {
      const saved = localStorage.getItem('kazu-dojo-settings')
      if (saved) {
        const settings = JSON.parse(saved) as AppSettings
        digitRange.value = settings.number.digitRange
        numberFormat.value = settings.number.format
        selectedCounters.value = settings.number.counters
        showFurigana.value = settings.number.showFurigana
        showRomaji.value = settings.number.showRomaji
        dateComponents.value = settings.date.components
        timeFormat.value = settings.date.timeFormat
        showDateFurigana.value = settings.date.showFurigana
        showDateRomaji.value = settings.date.showRomaji
        theme.value = settings.theme
        language.value = settings.language
        soundEnabled.value = settings.soundEnabled
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }

  const loadUISettings = () => {
    try {
      const saved = localStorage.getItem('kazu-dojo-ui-settings')
      if (saved) {
        const uiSettings = JSON.parse(saved)
        numberSettingsOpen.value = uiSettings.numberSettingsOpen ?? true
        dateSettingsOpen.value = uiSettings.dateSettingsOpen ?? true
      }
    } catch (error) {
      console.error('Failed to load UI settings:', error)
    }
  }

  const saveSettings = () => {
    try {
      localStorage.setItem('kazu-dojo-settings', JSON.stringify(appSettings.value))
    } catch (error) {
      console.error('Failed to save settings:', error)
    }
  }

  const saveUISettings = () => {
    try {
      const uiSettings = {
        numberSettingsOpen: numberSettingsOpen.value,
        dateSettingsOpen: dateSettingsOpen.value
      }
      localStorage.setItem('kazu-dojo-ui-settings', JSON.stringify(uiSettings))
    } catch (error) {
      console.error('Failed to save UI settings:', error)
    }
  }

  const resetSettings = () => {
    digitRange.value = [1, 16]
    numberFormat.value = 'jpn'
    selectedCounters.value = []
    showFurigana.value = true
    showRomaji.value = true
    dateComponents.value = ['year', 'month', 'day']
    timeFormat.value = '24-hour'
    showDateFurigana.value = true
    showDateRomaji.value = true
    theme.value = 'auto'
    language.value = 'en'
    soundEnabled.value = true
    numberSettingsOpen.value = true
    dateSettingsOpen.value = true
    saveSettings()
    saveUISettings()
  }

  // Load settings on store initialization
  loadSettings()
  loadUISettings()

  return {
    // State
    digitRange,
    numberFormat,
    selectedCounters,
    showFurigana,
    showRomaji,
    dateComponents,
    timeFormat,
    showDateFurigana,
    showDateRomaji,
    numberSettingsOpen,
    dateSettingsOpen,
    theme,
    language,
    soundEnabled,
    
    // Computed
    numberSettings,
    dateSettings,
    appSettings,
    
    // Actions
    loadSettings,
    loadUISettings,
    saveSettings,
    saveUISettings,
    resetSettings
  }
}) 