<script setup lang="ts">
import { useId } from 'vue'
import { useMissedStore } from '@/stores/missed'
import { useSettingsStore } from '@/stores/settings'
import ChoiceTile from './ChoiceTile.vue'
import SettingsGroup from './SettingsGroup.vue'

const showFurigana = defineModel<boolean>('showFurigana', { required: true })
const showRomaji = defineModel<boolean>('showRomaji', { required: true })

const { general } = useSettingsStore()
const missed = useMissedStore()
const contentId = useId()
</script>

<template>
  <section class="card">
    <h2>
      <button
        type="button"
        class="w-full min-h-14 px-4 sm:px-5 flex items-center justify-between rounded-2xl text-lg font-semibold"
        :aria-expanded="general.panelOpen"
        :aria-controls="contentId"
        @click="general.panelOpen = !general.panelOpen"
      >
        Settings
        <i
          aria-hidden="true"
          class="i-lucide-chevron-down w-5 h-5 text-ink-muted transition-transform duration-150"
          :class="{ 'rotate-180': general.panelOpen }"
        ></i>
      </button>
    </h2>

    <div v-show="general.panelOpen" :id="contentId" class="px-4 sm:px-5 pb-5 pt-1 space-y-6">
      <slot />

      <SettingsGroup title="Show the reading in">
        <div class="tiles">
          <ChoiceTile v-model="showFurigana" type="checkbox" label="Hiragana" />
          <ChoiceTile v-model="showRomaji" type="checkbox" label="Romaji" />
        </div>
      </SettingsGroup>

      <SettingsGroup
        title="Missed"
        hint="What you miss comes back more often, until you get it right twice. Saved in this browser only."
      >
        <div class="flex items-center justify-between gap-3">
          <p data-testid="missed">
            {{
              missed.count === 0
                ? 'Nothing to repeat'
                : `${missed.count} ${missed.count === 1 ? 'pattern' : 'patterns'} to repeat`
            }}
          </p>
          <button type="button" class="btn-quiet px-3 border border-control" @click="missed.clear">
            Clear
          </button>
        </div>
      </SettingsGroup>
    </div>
  </section>
</template>

<style scoped>
:deep(.tiles),
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(8rem, 100%), 1fr));
  gap: 0.5rem;
}
</style>
