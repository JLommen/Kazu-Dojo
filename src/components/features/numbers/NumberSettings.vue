<script setup lang="ts">
import ChoiceTile from '@/components/practice/ChoiceTile.vue'
import RangeSelect from '@/components/practice/RangeSelect.vue'
import SettingsGroup from '@/components/practice/SettingsGroup.vue'
import SettingsPanel from '@/components/practice/SettingsPanel.vue'
import { COUNTERS } from '@/japanese/counters'
import { MAX_DIGITS, type NumberFormat } from '@/japanese/numbers'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore().number

const digitOptions = Array.from({ length: MAX_DIGITS }, (_, i) => ({
  value: i + 1,
  label: i === 0 ? '1 digit' : `${i + 1} digits`,
}))

const formats: { value: NumberFormat; label: string; example: string }[] = [
  { value: 'jpn', label: 'Japanese', example: '123万4567' },
  { value: 'fours', label: 'In fours', example: '123 4567' },
  { value: 'west', label: 'Western', example: '1,234,567' },
  { value: 'none', label: 'Plain', example: '1234567' },
]
</script>

<template>
  <SettingsPanel
    v-model:show-furigana="settings.showFurigana"
    v-model:show-romaji="settings.showRomaji"
  >
    <SettingsGroup title="Length">
      <RangeSelect v-model="settings.digitRange" :options="digitOptions" />
    </SettingsGroup>

    <SettingsGroup title="Written as">
      <div class="tiles">
        <ChoiceTile
          v-for="format in formats"
          :key="format.value"
          v-model="settings.format"
          type="radio"
          name="number-format"
          :value="format.value"
          :label="format.label"
          :description="format.example"
        />
      </div>
    </SettingsGroup>

    <SettingsGroup
      title="Counters"
      hint="Pick any to practice counting things. Numbers stay within what the counter is used for."
    >
      <div class="tiles">
        <ChoiceTile
          v-for="counter in COUNTERS"
          :key="counter.id"
          v-model="settings.counters"
          type="checkbox"
          :value="counter.id"
          :label="`${counter.kanji} ${counter.romaji}`"
          lang="ja"
          :description="counter.english"
        />
      </div>
    </SettingsGroup>
  </SettingsPanel>
</template>
