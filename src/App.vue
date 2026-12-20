<script setup lang="ts">
import { computed, ref } from 'vue'
import NumberGenerator from '@/components/features/numbers/NumberGenerator.vue'
import DateGenerator from '@/components/features/dates/DateGenerator.vue'
import AboutBox from '@/components/AboutBox.vue'

const tabs = [
  {
    id: 'numbers',
    label: 'Numbers',
    shortLabel: 'Numbers',
    icon: 'i-lucide-hash',
    title: 'Practice Japanese Numbers',
    intro: 'Generate random numbers, test your reading skills, and practice with counters.',
    component: NumberGenerator,
  },
  {
    id: 'dates',
    label: 'Dates & Times',
    shortLabel: 'Dates',
    icon: 'i-lucide-calendar',
    title: 'Practice Japanese Dates & Times',
    intro: 'Generate random dates and times to improve your Japanese reading abilities.',
    component: DateGenerator,
  },
]

const activeId = ref('numbers')
const activeTab = computed(() => tabs.find((tab) => tab.id === activeId.value)!)
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-surface border-b border-line shadow-sm">
      <div
        class="page flex flex-col sm:flex-row justify-between items-center py-4 sm:h-16 gap-4 sm:gap-0"
      >
        <div class="flex items-center">
          <h1 class="text-2xl font-bold">Kazu Dojo</h1>
          <span class="ml-2 text-sm text-content-muted">Practice Japanese</span>
        </div>

        <nav class="flex gap-2 sm:gap-8">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            :aria-current="tab.id === activeId ? 'page' : undefined"
            class="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
            :class="
              tab.id === activeId
                ? 'bg-accent text-white shadow-sm'
                : 'text-content-secondary hover:shadow-sm'
            "
            @click="activeId = tab.id"
          >
            <i :class="tab.icon" class="w-4 h-4"></i>
            <span class="hidden sm:inline">{{ tab.label }}</span>
            <span class="sm:hidden">{{ tab.shortLabel }}</span>
          </button>
        </nav>
      </div>
    </header>

    <main class="page w-full flex-1 py-8">
      <div class="text-center mb-12">
        <h2 class="text-4xl font-bold mb-4">{{ activeTab.title }}</h2>
        <p class="text-lg text-content-secondary max-w-2xl mx-auto">{{ activeTab.intro }}</p>
      </div>

      <component :is="activeTab.component" />
    </main>

    <footer class="bg-surface border-t border-line">
      <p class="page py-6 text-center text-sm text-content-muted">
        &copy; 2025 Jasper Lommen | Built with Vue 3 + UnoCSS
      </p>
    </footer>

    <AboutBox />
  </div>
</template>
