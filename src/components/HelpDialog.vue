<script setup lang="ts">
import { useTemplateRef } from 'vue'
import ChoiceTile from '@/components/practice/ChoiceTile.vue'
import { useShortcuts } from '@/composables/useShortcuts'
import { useSettingsStore } from '@/stores/settings'

const { general } = useSettingsStore()
const dialog = useTemplateRef('dialog')

const shortcuts = [
  { action: 'Show the reading, then “Got it”', key: 'Space' },
  { action: '“Missed it”', key: 'M' },
  { action: 'Listen', key: 'L' },
  { action: 'Open this help', key: '?' },
]

const open = () => dialog.value?.showModal()
useShortcuts({ '?': open })

/** Clicks on the backdrop land on the dialog itself, clicks on its contents don't. */
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) dialog.value?.close()
}
</script>

<template>
  <button
    type="button"
    class="btn-quiet"
    aria-haspopup="dialog"
    :aria-keyshortcuts="general.shortcuts ? '?' : undefined"
    @click="open"
  >
    <i aria-hidden="true" class="i-lucide-circle-help w-5 h-5"></i>
    <span class="sr-only sm:not-sr-only">Help</span>
  </button>

  <dialog
    ref="dialog"
    aria-labelledby="help-title"
    class="m-auto w-[min(32rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] card text-ink"
    @click="closeOnBackdrop"
  >
    <div class="p-5 sm:p-6 space-y-6">
      <div class="flex items-center justify-between gap-4">
        <h2 id="help-title" class="text-xl font-bold">How it works</h2>
        <button type="button" class="btn-quiet" aria-label="Close" @click="dialog?.close()">
          <i aria-hidden="true" class="i-lucide-x w-5 h-5"></i>
        </button>
      </div>

      <ol class="list-decimal pl-5 space-y-1">
        <li>Read the number or date out loud.</li>
        <li>Show the reading to check yourself.</li>
        <li>Choose “Got it” or “Missed it”.</li>
      </ol>
      <p>
        What you miss comes back more often, until you get it right twice. It is the rule that comes
        back, not the same item: after missing 3本 you may get 13本.
      </p>
      <p>
        To train your ear instead, look away, press Listen and write down what you hear. The
        settings decide what you get to practice.
      </p>

      <section class="space-y-3">
        <h3 class="font-semibold">Keyboard shortcuts</h3>
        <dl class="space-y-2">
          <div
            v-for="shortcut in shortcuts"
            :key="shortcut.key"
            class="flex items-center justify-between gap-4"
          >
            <dt>{{ shortcut.action }}</dt>
            <dd>
              <kbd class="px-2 py-1 rounded-md border border-control bg-sunken text-sm">{{
                shortcut.key
              }}</kbd>
            </dd>
          </div>
        </dl>
        <ChoiceTile v-model="general.shortcuts" type="checkbox" label="Use keyboard shortcuts" />
      </section>
    </div>
  </dialog>
</template>

<style scoped>
dialog::backdrop {
  background: rgb(46 52 64 / 0.6); /* nord0 */
}
</style>
