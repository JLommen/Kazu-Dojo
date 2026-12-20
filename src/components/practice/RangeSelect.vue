<script setup lang="ts" generic="T extends string | number">
import { useId } from 'vue'

const props = defineProps<{ options: { value: T; label: string }[] }>()
const range = defineModel<[from: T, to: T]>({ required: true })

const id = useId()
const position = (value: T) => props.options.findIndex((option) => option.value === value)

// Moving one end past the other takes it along
function setFrom(from: T) {
  const to = range.value[1]
  range.value = [from, position(from) > position(to) ? from : to]
}

function setTo(to: T) {
  const from = range.value[0]
  range.value = [position(to) < position(from) ? to : from, to]
}

const ends = [
  { label: 'From', index: 0, set: setFrom },
  { label: 'To', index: 1, set: setTo },
] as const
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <div v-for="end in ends" :key="end.label">
      <label :for="`${id}-${end.index}`" class="block mb-1 text-sm text-ink-muted">
        {{ end.label }}
      </label>
      <div class="relative">
        <select
          :id="`${id}-${end.index}`"
          class="w-full min-h-11 pl-3 pr-9 appearance-none rounded-xl border border-control bg-card text-ink font-medium cursor-pointer hover:bg-accent-tint transition-colors duration-150"
          :value="range[end.index]"
          @change="end.set(options[($event.target as HTMLSelectElement).selectedIndex]!.value)"
        >
          <option v-for="option in options" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <i
          aria-hidden="true"
          class="i-lucide-chevron-down absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none"
        ></i>
      </div>
    </div>
  </div>
</template>
