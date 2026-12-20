<script setup lang="ts">
import { computed } from 'vue'
import ChoiceTile from '@/components/practice/ChoiceTile.vue'
import RangeSelect from '@/components/practice/RangeSelect.vue'
import SettingsGroup from '@/components/practice/SettingsGroup.vue'
import SettingsPanel from '@/components/practice/SettingsPanel.vue'
import { fillComponentGaps, type DateComponent, type TimeFormat } from '@/japanese/dates'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore().date

const components: { value: DateComponent; label: string }[] = [
  { value: 'year', label: 'Year' },
  { value: 'month', label: 'Month' },
  { value: 'day', label: 'Day' },
  { value: 'hour', label: 'Hour' },
  { value: 'minute', label: 'Minute' },
  { value: 'second', label: 'Second' },
]

const timeFormats: { value: TimeFormat; label: string; example: string }[] = [
  { value: '24-hour', label: '24-hour', example: '14時' },
  { value: '12-hour', label: '12-hour', example: '午後02時' },
]

type ComponentRange = [from: DateComponent, to: DateComponent]

const range = computed({
  get: (): ComponentRange => [settings.components[0]!, settings.components.at(-1)!],
  set: (ends: ComponentRange) => (settings.components = fillComponentGaps(ends)),
})
</script>

<template>
  <SettingsPanel
    v-model:show-furigana="settings.showFurigana"
    v-model:show-romaji="settings.showRomaji"
  >
    <SettingsGroup title="Practice" hint="Choose the same for both to practice just one part.">
      <RangeSelect v-model="range" :options="components" />
    </SettingsGroup>

    <SettingsGroup title="Clock">
      <div class="tiles">
        <ChoiceTile
          v-for="format in timeFormats"
          :key="format.value"
          v-model="settings.timeFormat"
          type="radio"
          name="time-format"
          :value="format.value"
          :label="format.label"
          :description="format.example"
        />
      </div>
    </SettingsGroup>
  </SettingsPanel>
</template>
