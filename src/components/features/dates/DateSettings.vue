<script setup lang="ts">
import OptionTile from '@/components/practice/OptionTile.vue'
import SettingsGroup from '@/components/practice/SettingsGroup.vue'
import SettingsPanel from '@/components/practice/SettingsPanel.vue'
import { fillComponentGaps, type DateComponent, type TimeFormat } from '@/japanese/dates'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore().date

const components: { value: DateComponent; label: string; example: string }[] = [
  { value: 'year', label: 'Year', example: '2024' },
  { value: 'month', label: 'Month', example: '12' },
  { value: 'day', label: 'Day', example: '25' },
  { value: 'hour', label: 'Hour', example: '14' },
  { value: 'minute', label: 'Minute', example: '30' },
  { value: 'second', label: 'Second', example: '45' },
]

const timeFormats: { value: TimeFormat; label: string; example: string }[] = [
  { value: '24-hour', label: '24-Hour', example: '14時30分' },
  { value: '12-hour', label: '12-Hour', example: '午後02時30分' },
]

function toggleComponent(component: DateComponent, enabled: boolean) {
  settings.components = fillComponentGaps(
    enabled
      ? [...settings.components, component]
      : settings.components.filter((selected) => selected !== component),
  )
}

/** At least one component has to stay selected. */
const isOnlyComponent = (component: DateComponent) =>
  settings.components.length === 1 && settings.components[0] === component
</script>

<template>
  <SettingsPanel
    v-model:open="settings.panelOpen"
    v-model:show-furigana="settings.showFurigana"
    v-model:show-romaji="settings.showRomaji"
  >
    <SettingsGroup
      title="Date/Time Components"
      hint="If you enable e.g. Year and Minute, all options in between must also be enabled."
    >
      <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
        <OptionTile
          v-for="component in components"
          :key="component.value"
          type="checkbox"
          name="date-components"
          :label="component.label"
          :description="component.example"
          :checked="settings.components.includes(component.value)"
          :disabled="isOnlyComponent(component.value)"
          @change="toggleComponent(component.value, $event)"
        />
      </div>
    </SettingsGroup>

    <SettingsGroup title="Time Format">
      <div class="flex flex-wrap gap-3">
        <OptionTile
          v-for="format in timeFormats"
          :key="format.value"
          type="radio"
          name="time-format"
          :label="format.label"
          :description="format.example"
          :checked="settings.timeFormat === format.value"
          @change="settings.timeFormat = format.value"
        />
      </div>
    </SettingsGroup>
  </SettingsPanel>
</template>
