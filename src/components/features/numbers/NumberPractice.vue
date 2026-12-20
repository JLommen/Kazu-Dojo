<script setup lang="ts">
import PracticeStage from '@/components/practice/PracticeStage.vue'
import { usePractice } from '@/composables/usePractice'
import { getCounter, readCounter, type CounterId } from '@/japanese/counters'
import { formatNumber, readNumber } from '@/japanese/numbers'
import { counterPatterns, numberPatterns } from '@/japanese/patterns'
import { pickRandom, randomCount, randomDigits } from '@/japanese/random'
import { useSettingsStore } from '@/stores/settings'
import NumberSettings from './NumberSettings.vue'

interface NumberItem {
  digits: string
  counter?: CounterId
}

const settings = useSettingsStore().number

const practice = usePractice<NumberItem>({
  generate() {
    if (settings.counters.length === 0) return { digits: randomDigits(settings.digitRange) }
    const counter = pickRandom(settings.counters)
    return { digits: randomCount(counter, settings.digitRange), counter }
  },
  format({ digits, counter }) {
    return formatNumber(digits, settings.format) + (counter ? getCounter(counter).kanji : '')
  },
  read({ digits, counter }) {
    return counter ? readCounter(digits, counter) : readNumber(digits)
  },
  patternsOf({ digits, counter }) {
    return counter ? counterPatterns(digits, counter) : numberPatterns(digits)
  },
  regenerateOn: () => [settings.digitRange, settings.counters],
})
</script>

<template>
  <PracticeStage
    title="How do you read this number?"
    :practice="practice"
    :show-furigana="settings.showFurigana"
    :show-romaji="settings.showRomaji"
  />
  <NumberSettings />
</template>
