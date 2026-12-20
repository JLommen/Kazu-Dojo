<script setup lang="ts">
import PracticeCard from '@/components/practice/PracticeCard.vue'
import { usePractice } from '@/composables/usePractice'
import { formatDate, readDate } from '@/japanese/dates'
import { randomDateParts } from '@/japanese/random'
import { useSettingsStore } from '@/stores/settings'
import DateSettings from './DateSettings.vue'

const settings = useSettingsStore().date

const practice = usePractice({
  generate: () => randomDateParts(settings.components),
  format: (parts) => formatDate(parts, settings.timeFormat),
  read: (parts) => readDate(parts, settings.timeFormat),
})
</script>

<template>
  <div class="space-y-8">
    <PracticeCard
      title="Date/Time Display"
      generate-label="Generate Date/Time"
      generate-icon="i-lucide-calendar"
      :practice="practice"
      :show-furigana="settings.showFurigana"
      :show-romaji="settings.showRomaji"
    />
    <DateSettings />
  </div>
</template>
