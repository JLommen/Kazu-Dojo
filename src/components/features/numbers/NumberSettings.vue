<script setup lang="ts">
import OptionTile from '@/components/practice/OptionTile.vue'
import SettingsGroup from '@/components/practice/SettingsGroup.vue'
import SettingsPanel from '@/components/practice/SettingsPanel.vue'
import { COUNTERS, type CounterId } from '@/japanese/counters'
import type { NumberFormat } from '@/japanese/numbers'
import { useSettingsStore } from '@/stores/settings'
import DigitRangeSlider from './DigitRangeSlider.vue'

const settings = useSettingsStore().number

const formats: { value: NumberFormat; label: string; example: string }[] = [
  { value: 'jpn', label: 'Japanese Notation', example: '1万2345' },
  { value: 'fours', label: 'Groups of 4', example: '1234 5678' },
  { value: 'west', label: 'Western Grouping', example: '1,234,567' },
  { value: 'none', label: 'No Grouping', example: '1234567' },
]

function toggleCounter(id: CounterId, enabled: boolean) {
  settings.counters = enabled
    ? [...settings.counters, id]
    : settings.counters.filter((counter) => counter !== id)
}
</script>

<template>
  <SettingsPanel
    v-model:open="settings.panelOpen"
    v-model:show-furigana="settings.showFurigana"
    v-model:show-romaji="settings.showRomaji"
  >
    <SettingsGroup
      title="Number of Digits: "
      hint="The app will choose a random digit count in this range."
    >
      <template #title-extra>
        <strong class="text-accent">
          {{ settings.digitRange[0] }} - {{ settings.digitRange[1] }}
        </strong>
      </template>
      <DigitRangeSlider v-model="settings.digitRange" />
    </SettingsGroup>

    <SettingsGroup title="Number Format">
      <div class="grid md:grid-cols-2 gap-3">
        <OptionTile
          v-for="format in formats"
          :key="format.value"
          type="radio"
          name="number-format"
          :label="format.label"
          :description="format.example"
          :checked="settings.format === format.value"
          @change="settings.format = format.value"
        />
      </div>
    </SettingsGroup>

    <SettingsGroup
      title="Counters (Optional)"
      hint="If any counter is enabled, a random count is generated with that counter. Large counts are limited to what the counter is used for."
    >
      <div class="grid md:grid-cols-4 gap-3">
        <OptionTile
          v-for="counter in COUNTERS"
          :key="counter.id"
          type="checkbox"
          name="counters"
          :label="`${counter.kanji} (${counter.romaji})`"
          :description="counter.english"
          :checked="settings.counters.includes(counter.id)"
          @change="toggleCounter(counter.id, $event)"
        />
      </div>
    </SettingsGroup>
  </SettingsPanel>
</template>
