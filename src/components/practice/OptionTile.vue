<script setup lang="ts">
import { nextTick } from 'vue'

const props = defineProps<{
  type: 'radio' | 'checkbox'
  name: string
  label: string
  description: string
  checked: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{ change: [checked: boolean] }>()

async function onChange(event: Event) {
  const input = event.target as HTMLInputElement
  emit('change', input.checked)
  // The parent may not accept the change, so keep the input in step with what is shown
  await nextTick()
  input.checked = props.checked
}
</script>

<template>
  <label
    class="tile relative flex items-center gap-3 p-3 rounded-lg border-2 transition-all duration-200"
    :class="[
      checked
        ? 'border-accent bg-accent-faint shadow-md'
        : 'border-line bg-surface hover:shadow-sm',
      disabled ? 'cursor-not-allowed' : 'cursor-pointer',
    ]"
  >
    <input
      :type="type"
      :name="name"
      :checked="checked"
      :disabled="disabled"
      class="sr-only"
      @change="onChange"
    />
    <span
      class="w-4 h-4 shrink-0 flex items-center justify-center border-2"
      :class="[
        type === 'radio' ? 'rounded-full' : 'rounded',
        checked ? 'border-accent bg-accent' : 'border-line-strong',
      ]"
    >
      <span v-if="checked && type === 'radio'" class="w-2 h-2 rounded-full bg-white"></span>
      <i v-else-if="checked" class="i-lucide-check w-3 h-3 text-white"></i>
    </span>
    <span>
      <span class="block font-medium">{{ label }}</span>
      <span class="block text-sm text-content-muted">{{ description }}</span>
    </span>
  </label>
</template>

<style scoped>
.tile:has(:focus-visible) {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
