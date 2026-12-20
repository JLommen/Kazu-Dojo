<script setup lang="ts">
defineProps<{ title: string; hint?: string }>()
</script>

<template>
  <fieldset>
    <legend class="mb-3 text-sm font-medium text-content-secondary">
      {{ title }}<slot name="title-extra" />
    </legend>
    <slot />
    <p v-if="hint" class="mt-2 text-sm text-content-muted">{{ hint }}</p>
  </fieldset>
</template>
