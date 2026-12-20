<script setup lang="ts">
import type { Practice } from '@/composables/usePractice'

defineProps<{
  title: string
  generateLabel: string
  generateIcon: string
  practice: Practice
  showFurigana: boolean
  showRomaji: boolean
}>()
</script>

<template>
  <section class="card text-center">
    <h3 class="text-2xl font-semibold mb-6">{{ title }}</h3>

    <Transition name="item" mode="out-in">
      <div
        :key="practice.display"
        lang="ja"
        data-testid="display"
        class="mb-6 p-4 sm:p-8 text-4xl sm:text-5xl lg:text-6xl font-bold [overflow-wrap:anywhere] text-accent border-2 border-line rounded-xl transition-all duration-300"
        :class="practice.isRevealed ? 'bg-surface-secondary opacity-75' : 'bg-surface'"
      >
        {{ practice.display }}
      </div>
    </Transition>

    <div aria-live="polite">
      <Transition name="fade">
        <div
          v-if="practice.isRevealed && (showFurigana || showRomaji)"
          data-testid="reading"
          class="mb-6 p-6 space-y-4 font-medium bg-accent-faint border border-accent-line rounded-xl"
        >
          <p v-if="showFurigana" lang="ja" class="text-2xl">{{ practice.reading.kana }}</p>
          <p v-if="showRomaji" class="text-xl text-content-secondary">
            {{ practice.reading.romaji }}
          </p>
        </div>
      </Transition>
    </div>

    <div class="flex flex-wrap justify-center gap-3 sm:gap-4">
      <button type="button" class="btn-primary" @click="practice.next">
        <i :class="generateIcon" class="w-5 h-5"></i>
        {{ generateLabel }}
      </button>
      <button
        v-if="!practice.isRevealed"
        type="button"
        class="btn-secondary"
        @click="practice.reveal"
      >
        <i class="i-lucide-eye w-5 h-5"></i>
        Reveal Reading
      </button>
      <button v-else type="button" class="btn-secondary" @click="practice.playAudio">
        <i class="i-lucide-volume-2 w-5 h-5"></i>
        Play Audio
      </button>
    </div>
  </section>
</template>

<style scoped>
.item-enter-active,
.item-leave-active,
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.item-enter-from,
.item-leave-to,
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.item-enter-from {
  transform: scale(0.9);
}

.item-leave-to {
  transform: scale(1.1);
}
</style>
