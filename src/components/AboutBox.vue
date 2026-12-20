<script setup lang="ts">
import { ref } from 'vue'

const MINIMIZED_KEY = 'kazu-dojo-about-minimized'

const features = [
  {
    icon: 'i-lucide-hash',
    name: 'Numbers',
    text: 'Work with counters, different number types, and various ranges',
  },
  {
    icon: 'i-lucide-calendar',
    name: 'Dates & Times',
    text: 'Learn how to read years, months, days, hours, minutes, and seconds',
  },
  {
    icon: 'i-lucide-volume-2',
    name: 'Audio',
    text: 'Listen to pronunciation to learn how words sound',
  },
  {
    icon: 'i-lucide-settings',
    name: 'Customizable',
    text: 'Pick what you want to study and how you want to see the readings',
  },
]

const shortcuts = [
  { action: 'Reveal reading / Generate new', key: 'Space' },
  { action: 'Play audio', key: 'Z' },
]

// Open for first-time visitors
const isOpen = ref(localStorage.getItem(MINIMIZED_KEY) === null)

function open() {
  isOpen.value = true
  localStorage.removeItem(MINIMIZED_KEY)
}

function minimize() {
  isOpen.value = false
  localStorage.setItem(MINIMIZED_KEY, 'true')
}
</script>

<template>
  <Transition name="bubble">
    <section
      v-if="isOpen"
      aria-labelledby="about-title"
      class="fixed z-50 bottom-4 md:bottom-6 right-4 md:right-6 left-4 md:left-auto md:w-[580px] max-h-[calc(100vh-2rem)] overflow-y-auto p-4 md:p-6 bg-surface-overlay backdrop-blur-md border border-line rounded-2xl shadow-2xl"
    >
      <div class="flex items-center justify-between mb-4 md:mb-6">
        <div class="flex items-center gap-3">
          <i class="i-lucide-graduation-cap w-5 h-5 md:w-6 md:h-6 text-accent"></i>
          <h3 id="about-title" class="text-lg md:text-xl font-semibold">About Kazu Dojo</h3>
        </div>
        <button
          type="button"
          title="Close about box"
          class="w-8 h-8 flex items-center justify-center rounded-lg bg-surface-tertiary text-content-secondary border border-line-strong shadow-sm hover:shadow-md transition-all duration-200"
          @click="minimize"
        >
          <span aria-hidden="true" class="text-lg font-semibold">×</span>
        </button>
      </div>

      <div class="grid md:grid-cols-2 gap-6 md:gap-8">
        <div>
          <h4 class="font-medium mb-3">Welcome to Kazu Dojo!</h4>
          <p class="text-sm mb-4 leading-relaxed text-content-secondary">
            Practice reading Japanese numbers, dates, and times. Get new examples to work with, see
            readings in hiragana and romaji, and hear how everything sounds.
          </p>

          <h4 class="font-medium mb-3">Features</h4>
          <ul class="text-sm space-y-2 text-content-secondary">
            <li v-for="feature in features" :key="feature.name" class="flex items-start gap-2">
              <i :class="feature.icon" class="w-4 h-4 mt-0.5 shrink-0 text-accent"></i>
              <span
                ><strong>{{ feature.name }}:</strong> {{ feature.text }}</span
              >
            </li>
          </ul>

          <div class="mt-6 pt-4 border-t border-line flex items-center gap-3">
            <div>
              <h4 class="font-medium text-sm">Open Source</h4>
              <p class="text-xs text-content-secondary">View code on GitHub</p>
            </div>
            <a
              href="https://github.com/JLommen/Kazu-Dojo"
              target="_blank"
              rel="noopener noreferrer"
              title="View on GitHub"
              class="p-2 rounded-lg text-content-secondary hover:bg-surface-tertiary transition-all duration-200"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" class="w-10 h-10">
                <path
                  d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.20 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
                />
              </svg>
              <span class="sr-only">View Kazu Dojo on GitHub</span>
            </a>
          </div>
        </div>

        <div>
          <h4 class="font-medium mb-3">Keyboard Shortcuts</h4>
          <p class="text-sm mb-4 text-content-secondary">
            Use these shortcuts for faster practice:
          </p>

          <div class="space-y-3">
            <div
              v-for="shortcut in shortcuts"
              :key="shortcut.key"
              class="flex items-center justify-between text-xs md:text-sm text-content-secondary"
            >
              <span>{{ shortcut.action }}</span>
              <kbd
                class="px-2 py-1 text-xs rounded bg-surface-secondary text-content border border-line-strong"
                >{{ shortcut.key }}</kbd
              >
            </div>
          </div>

          <div
            class="mt-4 md:mt-6 p-3 flex items-start gap-2 rounded-lg text-xs bg-accent-faint border border-accent-line"
          >
            <i class="i-lucide-lightbulb w-4 h-4 mt-0.5 shrink-0 text-accent"></i>
            <div>
              <p class="font-medium mb-1">Pro Tip</p>
              <p class="leading-relaxed text-content-secondary">
                Practice with your eyes closed! Generate content, listen to the audio, then reveal
                to check your understanding.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </Transition>

  <Transition name="bubble">
    <button
      v-if="!isOpen"
      type="button"
      class="fixed z-50 bottom-4 md:bottom-6 right-4 md:right-6 px-3 md:px-4 py-2 md:py-3 flex items-center gap-2 text-xs md:text-sm font-medium text-content-secondary bg-surface-overlay backdrop-blur-md border border-line rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
      @click="open"
    >
      <i class="i-lucide-help-circle w-4 h-4 text-accent"></i>
      Need Help?
      <i class="i-lucide-chevron-up w-4 h-4"></i>
    </button>
  </Transition>
</template>

<style scoped>
.bubble-enter-active,
.bubble-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: bottom right;
}

.bubble-enter-from,
.bubble-leave-to {
  opacity: 0;
  transform: scale(0.8) translateY(20px);
}
</style>
