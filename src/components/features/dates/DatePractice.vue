<script setup lang="ts">
import { computed } from 'vue'
import PracticeStage from '@/components/practice/PracticeStage.vue'
import { usePractice } from '@/composables/usePractice'
import { formatDate, readDate } from '@/japanese/dates'
import { datePatterns } from '@/japanese/patterns'
import { randomDateParts } from '@/japanese/random'
import { useSettingsStore } from '@/stores/settings'
import DateSettings from './DateSettings.vue'

const settings = useSettingsStore().date

const practice = usePractice({
  generate: () => randomDateParts(settings.components),
  format: (parts) => formatDate(parts, settings.timeFormat),
  read: (parts) => readDate(parts, settings.timeFormat),
  patternsOf: (parts) => datePatterns(parts, settings.timeFormat),
  regenerateOn: () => settings.components,
})

const title = computed(() => {
  const hasDate = ['year', 'month', 'day'].includes(settings.components[0]!)
  return `How do you read this ${hasDate ? 'date' : 'time'}?`
})
</script>

<template>
  <PracticeStage
    :title="title"
    :practice="practice"
    :show-furigana="settings.showFurigana"
    :show-romaji="settings.showRomaji"
  />
  <DateSettings />
</template>
