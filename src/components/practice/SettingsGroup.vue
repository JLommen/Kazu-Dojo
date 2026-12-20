<script setup lang="ts">
import { useId } from 'vue'

defineProps<{ title: string; hint?: string }>()

const hintId = useId()
</script>

<template>
  <fieldset :aria-describedby="hint ? hintId : undefined">
    <legend class="mb-2 font-semibold">{{ title }}</legend>
    <p v-if="hint" :id="hintId" class="mb-3 text-sm text-ink-muted">{{ hint }}</p>
    <slot />
  </fieldset>
</template>
