<script setup lang="ts">
import { computed, onUnmounted, ref, watchEffect } from 'vue'
import HelpDialog from '@/components/HelpDialog.vue'
import DatePractice from '@/components/features/dates/DatePractice.vue'
import NumberPractice from '@/components/features/numbers/NumberPractice.vue'

const pages = [
  {
    hash: '#numbers',
    label: 'Numbers',
    shortLabel: 'Numbers',
    component: NumberPractice,
  },
  {
    hash: '#dates',
    label: 'Dates & times',
    shortLabel: 'Dates',
    component: DatePractice,
  },
]

// The page is in the URL, so the back button, bookmarks and links work
const hash = ref(location.hash)
const onHashChange = () => (hash.value = location.hash)
window.addEventListener('hashchange', onHashChange)
onUnmounted(() => window.removeEventListener('hashchange', onHashChange))

const page = computed(() => pages.find((p) => p.hash === hash.value) ?? pages[0]!)

watchEffect(() => {
  document.title = `${page.value.label} | Kazu Dojo`
})
</script>

<template>
  <div class="min-h-dvh max-w-6xl mx-auto px-4 sm:px-6 flex flex-col">
    <header class="py-3 sm:py-4 flex flex-wrap items-center gap-x-2 gap-y-2">
      <p class="flex items-center gap-2 sm:gap-2.5 sm:text-lg font-bold">
        <span
          lang="ja"
          aria-hidden="true"
          class="w-8 h-8 flex items-center justify-center rounded-lg bg-seal text-white text-xl"
          >数</span
        >
        Kazu Dojo
      </p>

      <div class="ml-auto flex items-center gap-1 sm:gap-3">
        <nav aria-label="What to practice" class="flex gap-1">
          <a
            v-for="p in pages"
            :key="p.hash"
            :href="p.hash"
            :aria-current="p === page ? 'page' : undefined"
            class="min-h-11 px-2 sm:px-4 flex items-center rounded-xl font-medium transition-colors duration-150"
            :class="
              p === page
                ? 'bg-accent text-on-accent'
                : 'text-ink-muted hover:bg-accent-tint hover:text-ink'
            "
          >
            <span class="hidden sm:inline">{{ p.label }}</span>
            <span class="sm:hidden">{{ p.shortLabel }}</span>
          </a>
        </nav>
        <HelpDialog />
      </div>
    </header>

    <main
      class="flex-1 grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start content-start"
    >
      <component :is="page.component" />
    </main>

    <footer
      class="py-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm text-ink-muted"
    >
      <p>&copy; 2025 Jasper Lommen</p>
      <a
        href="https://github.com/JLommen/Kazu-Dojo"
        class="py-1 underline underline-offset-3 hover:text-ink"
        >Source code on GitHub</a
      >
    </footer>
  </div>
</template>
