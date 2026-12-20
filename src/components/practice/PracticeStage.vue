<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import type { Practice } from '@/composables/usePractice'
import { useSettingsStore } from '@/stores/settings'

const props = defineProps<{
  title: string
  practice: Practice
  showFurigana: boolean
  showRomaji: boolean
}>()

const { general } = useSettingsStore()
const mainButton = useTemplateRef('mainButton')

/** The button that was pressed disappears, so move the focus to the one that stays. */
function miss() {
  props.practice.miss()
  mainButton.value?.focus()
}

/** The digits and the Japanese units between them, e.g. 12 · 万 · 3456 · 本 */
const segments = computed(() =>
  (props.practice.display.match(/[\d, ]+|[^\d, ]+/g) ?? []).map((text) => ({
    text,
    isUnit: !/\d/.test(text),
    // 午前 and 午後 belong to the hour after them
    canBreakAfter: !/\d|午/.test(text),
  })),
)

/** Approximate width in em, so that the text can be sized to fit on one line. */
const width = computed(() =>
  [...props.practice.display].reduce(
    (sum, char) => sum + (/\d/.test(char) ? 0.62 : /[, ]/.test(char) ? 0.3 : 1),
    0,
  ),
)
</script>

<template>
  <section class="card p-4 sm:p-8 flex flex-col gap-6 lg:sticky lg:top-4">
    <h1 class="text-center font-medium text-ink-muted">{{ title }}</h1>

    <div class="stage flex-1 flex flex-col gap-6">
      <div
        aria-live="polite"
        class="flex-1 min-h-28 sm:min-h-48 flex items-center justify-center text-center"
      >
        <p
          :key="practice.display"
          lang="ja"
          data-testid="display"
          class="prompt appear"
          :style="{ '--width': Math.max(width, 1) }"
        >
          <template v-for="(segment, index) in segments" :key="index"
            ><span :class="{ 'text-accent': segment.isUnit }">{{ segment.text }}</span
            ><wbr v-if="segment.canBreakAfter"
          /></template>
        </p>
      </div>

      <div
        class="min-h-44 sm:min-h-52 p-4 sm:p-6 flex flex-col items-center justify-center rounded-xl bg-sunken text-center"
      >
        <div aria-live="polite">
          <div v-if="practice.isRevealed" data-testid="reading" class="appear space-y-3">
            <p v-if="showFurigana" lang="ja" class="kana text-2xl sm:text-3xl font-medium">
              <template v-for="(word, index) in practice.reading.words" :key="index"
                >{{ word }}<wbr
              /></template>
            </p>
            <p v-if="showRomaji" class="text-lg text-ink-muted">{{ practice.reading.romaji }}</p>
            <p v-if="!showFurigana && !showRomaji" class="text-ink-muted">
              Hiragana and romaji are both turned off in the settings.
            </p>
          </div>
        </div>
        <p v-if="!practice.isRevealed" class="text-ink-muted">
          Say it out loud, then check the reading.
        </p>
      </div>
    </div>

    <!-- Three columns, so the main button doesn't move when "Missed it" appears next to it -->
    <div class="flex gap-2 sm:grid sm:grid-cols-3 sm:gap-3">
      <button
        type="button"
        class="btn-secondary"
        :aria-keyshortcuts="general.shortcuts ? 'L' : undefined"
        @click="practice.listen"
      >
        <i aria-hidden="true" class="i-lucide-volume-2 w-5 h-5"></i>
        <span class="sr-only sm:not-sr-only">Listen</span>
        <kbd v-if="general.shortcuts" aria-hidden="true" class="key">L</kbd>
      </button>
      <!-- One button for both steps, so it keeps its place and its focus -->
      <button
        ref="mainButton"
        type="button"
        class="btn-primary flex-1"
        :aria-keyshortcuts="general.shortcuts ? 'Space' : undefined"
        @click="practice.advance"
      >
        {{ practice.isRevealed ? 'Got it' : 'Show reading' }}
        <kbd v-if="general.shortcuts" aria-hidden="true" class="key">Space</kbd>
      </button>
      <button
        v-if="practice.isRevealed"
        type="button"
        class="btn-secondary flex-1"
        :aria-keyshortcuts="general.shortcuts ? 'M' : undefined"
        @click="miss"
      >
        Missed it
        <kbd v-if="general.shortcuts" aria-hidden="true" class="key">M</kbd>
      </button>
    </div>
  </section>
</template>

<style scoped>
.stage {
  container-type: inline-size;
}

.prompt {
  font-size: clamp(2.25rem, calc(94cqi / var(--width)), 6.5rem);
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

/* Only breaks between words, unless a word doesn't fit at all */
.kana {
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.key {
  display: none;
  padding: 0.125rem 0.375rem;
  border: 1px solid currentColor;
  border-radius: 0.375rem;
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Shortcut hints are only useful with a keyboard */
@media (hover: hover) and (pointer: fine) and (min-width: 30rem) {
  .key {
    display: inline-block;
  }
}

.appear {
  animation: appear 0.2s ease-out;
}

@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(0.25rem);
  }
}
</style>
