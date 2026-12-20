<script setup lang="ts">
import SettingsGroup from './SettingsGroup.vue'

const open = defineModel<boolean>('open', { required: true })
const showFurigana = defineModel<boolean>('showFurigana', { required: true })
const showRomaji = defineModel<boolean>('showRomaji', { required: true })
</script>

<template>
  <section class="card">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-xl font-semibold">Settings</h3>
      <button type="button" class="btn-ghost" :aria-expanded="open" @click="open = !open">
        <i v-if="open" class="i-lucide-chevron-up w-5 h-5"></i>
        <i v-else class="i-lucide-settings w-5 h-5"></i>
        {{ open ? 'Hide' : 'Show' }} Settings
      </button>
    </div>

    <Transition name="slide">
      <div v-if="open" class="space-y-6">
        <slot />

        <SettingsGroup title="Reading Options">
          <div class="flex gap-6">
            <label class="flex items-center gap-2">
              <input v-model="showFurigana" type="checkbox" class="w-4 h-4 accent-accent" />
              Furigana
            </label>
            <label class="flex items-center gap-2">
              <input v-model="showRomaji" type="checkbox" class="w-4 h-4 accent-accent" />
              Romaji
            </label>
          </div>
        </SettingsGroup>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
