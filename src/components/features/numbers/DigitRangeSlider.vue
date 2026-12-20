<script setup lang="ts">
import { computed } from 'vue'
import { MAX_DIGITS } from '@/japanese/numbers'
import type { DigitRange } from '@/japanese/random'

const range = defineModel<DigitRange>({ required: true })

const percent = (digits: number) => ((digits - 1) / (MAX_DIGITS - 1)) * 100
const fill = computed(() => ({
  left: `${percent(range.value[0])}%`,
  right: `${100 - percent(range.value[1])}%`,
}))

const inputValue = (event: Event) => Number((event.target as HTMLInputElement).value)

// Dragging one handle past the other takes it along
function setMin(event: Event) {
  const min = inputValue(event)
  range.value = [min, Math.max(min, range.value[1])]
}

function setMax(event: Event) {
  const max = inputValue(event)
  range.value = [Math.min(max, range.value[0]), max]
}
</script>

<template>
  <div class="relative h-8">
    <div class="absolute top-1/2 -translate-y-1/2 w-full h-2 rounded bg-line">
      <div class="absolute h-full rounded bg-accent" :style="fill"></div>
    </div>
    <!-- With both handles in one spot only the maximum can be dragged, in either direction -->
    <input
      type="range"
      aria-label="Minimum number of digits"
      min="1"
      :max="MAX_DIGITS"
      :value="range[0]"
      class="handle"
      :class="{ 'opacity-0': range[0] === range[1] }"
      @input="setMin"
    />
    <input
      type="range"
      aria-label="Maximum number of digits"
      min="1"
      :max="MAX_DIGITS"
      :value="range[1]"
      class="handle"
      @input="setMax"
    />
  </div>
</template>

<style scoped>
/* Two range inputs on top of each other, where only the handles can be grabbed */
.handle {
  position: absolute;
  inset: 0;
  width: 100%;
  appearance: none;
  background: transparent;
  pointer-events: none;
  --size: 20px;
}

@media (max-width: 768px) {
  .handle {
    --size: 24px;
  }
}

/* Browsers drop a rule with a selector they don't know, so these can't be combined */
.handle::-webkit-slider-thumb {
  appearance: none;
  width: var(--size);
  height: var(--size);
  border: 2px solid white;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  pointer-events: auto;
}

.handle::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--size);
  height: var(--size);
  border: 2px solid white;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  pointer-events: auto;
}

.handle::-webkit-slider-thumb:hover {
  background: var(--accent-strong);
}

.handle::-moz-range-thumb:hover {
  background: var(--accent-strong);
}
</style>
