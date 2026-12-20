<script setup lang="ts">
defineProps<{
  type: 'radio' | 'checkbox'
  name?: string
  value?: string
  label: string
  description?: string
  /** Set when the label contains Japanese, so that it gets Japanese glyphs. */
  lang?: string
}>()

/** The selected value for radios, true/false or a list of values for checkboxes. */
const model = defineModel<string | boolean | string[]>({ required: true })
</script>

<template>
  <label
    class="tile flex items-center gap-3 min-h-11 px-3 py-2 rounded-xl border border-control cursor-pointer hover:bg-accent-tint transition-colors duration-150"
  >
    <input
      v-model="model"
      :type="type"
      :name="name"
      :value="value"
      class="w-4.5 h-4.5 shrink-0 cursor-pointer"
    />
    <span class="min-w-0 leading-tight">
      <span :lang="lang" class="block font-medium">{{ label }}</span>
      <span v-if="description" class="block mt-0.5 text-sm text-ink-muted">{{ description }}</span>
    </span>
  </label>
</template>

<style scoped>
.tile:has(:checked) {
  border-color: var(--accent);
  background: var(--accent-tint);
  box-shadow: inset 0 0 0 1px var(--accent);
}
</style>
