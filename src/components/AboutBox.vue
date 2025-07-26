<template>
  <!-- Floating bubble positioned at bottom right -->
  <div class="fixed bottom-4 md:bottom-6 right-4 md:right-6 left-4 md:left-auto z-50">
    <!-- Expanded state - comprehensive floating bubble -->
    <Transition name="bubble">
      <div
        v-if="isExpanded"
        class="bg-white/95 backdrop-blur-md border border-gray-200/50 rounded-2xl shadow-2xl w-full md:max-w-2xl md:w-[580px]"
        style="
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(15px);
          border-color: var(--border-light);
        "
      >
        <div class="p-4 md:p-6">
          <!-- Header with minimize button -->
          <div class="flex items-center justify-between mb-4 md:mb-6">
            <div class="flex items-center space-x-3">
              <i
                class="i-lucide-graduation-cap w-5 h-5 md:w-6 md:h-6"
                style="color: var(--accent-primary)"
              ></i>
              <h3 class="text-lg md:text-xl font-semibold" style="color: var(--text-primary)">
                About Kazu Dojo
              </h3>
            </div>
            <button
              @click="minimize"
              class="w-8 h-8 rounded-lg bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 hover:border-neutral-400 transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center"
              style="color: var(--text-secondary)"
              title="Close about box"
            >
              <span aria-hidden="true" class="text-lg font-semibold">×</span>
            </button>
          </div>

          <!-- Content -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <!-- Left column - About -->
            <div>
              <h4 class="font-medium mb-3" style="color: var(--text-primary)">
                Welcome to Kazu Dojo!
              </h4>
              <p class="text-sm mb-4 leading-relaxed" style="color: var(--text-secondary)">
                Practice reading Japanese numbers, dates, and times. Get new examples to work with,
                see readings in hiragana and romaji, and hear how everything sounds.
              </p>

              <h4 class="font-medium mb-3" style="color: var(--text-primary)">Features</h4>
              <ul class="text-sm space-y-2 mb-6" style="color: var(--text-secondary)">
                <li class="flex items-start space-x-2">
                  <i
                    class="i-lucide-hash w-4 h-4 mt-0.5 flex-shrink-0"
                    style="color: var(--accent-primary)"
                  ></i>
                  <span
                    ><strong>Numbers:</strong> Work with counters, different number types, and
                    various ranges</span
                  >
                </li>
                <li class="flex items-start space-x-2">
                  <i
                    class="i-lucide-calendar w-4 h-4 mt-0.5 flex-shrink-0"
                    style="color: var(--accent-primary)"
                  ></i>
                  <span
                    ><strong>Dates & Times:</strong> Learn how to read years, months, days, hours,
                    minutes, and seconds</span
                  >
                </li>
                <li class="flex items-start space-x-2">
                  <i
                    class="i-lucide-volume-2 w-4 h-4 mt-0.5 flex-shrink-0"
                    style="color: var(--accent-primary)"
                  ></i>
                  <span
                    ><strong>Audio:</strong> Listen to pronunciation to learn how words sound</span
                  >
                </li>
                <li class="flex items-start space-x-2">
                  <i
                    class="i-lucide-settings w-4 h-4 mt-0.5 flex-shrink-0"
                    style="color: var(--accent-primary)"
                  ></i>
                  <span
                    ><strong>Customizable:</strong> Pick what you want to study and how you want to
                    see the readings</span
                  >
                </li>
              </ul>

              <!-- GitHub repository link -->
              <div class="mt-6 pt-4 border-t border-gray-200/50">
                <div class="flex items-center space-x-3">
                  <div>
                    <h4 class="font-medium text-sm" style="color: var(--text-primary)">
                      Open Source
                    </h4>
                    <p class="text-xs" style="color: var(--text-secondary)">View code on GitHub</p>
                  </div>
                  <a
                    href="https://github.com/JLommen/Kazu-Dojo"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-lg hover:bg-gray-100/50 transition-all duration-200 p-1 md:p-2"
                    title="View on GitHub"
                    style="color: var(--text-secondary)"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="40"
                      viewBox="0 0 16 16"
                      width="40"
                      aria-hidden="true"
                      fill="currentColor"
                      class="md:w-[60px] md:h-[60px]"
                    >
                      <path
                        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.20 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
                      />
                    </svg>
                    <span class="sr-only">View Kazu Dojo on GitHub</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- Right column - Keyboard shortcuts -->
            <div>
              <h4 class="font-medium mb-3" style="color: var(--text-primary)">
                Keyboard Shortcuts
              </h4>
              <p class="text-sm mb-4" style="color: var(--text-secondary)">
                Use these shortcuts for faster practice:
              </p>

              <div class="space-y-2 md:space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs md:text-sm" style="color: var(--text-secondary)"
                    >Reveal reading / Generate new</span
                  >
                  <kbd
                    class="px-2 py-1 text-xs bg-gray-100 rounded border"
                    style="
                      background: var(--bg-secondary);
                      color: var(--text-primary);
                      border-color: var(--border-medium);
                    "
                    >Space</kbd
                  >
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs md:text-sm" style="color: var(--text-secondary)"
                    >Play audio</span
                  >
                  <kbd
                    class="px-2 py-1 text-xs bg-gray-100 rounded border"
                    style="
                      background: var(--bg-secondary);
                      color: var(--text-primary);
                      border-color: var(--border-medium);
                    "
                    >Z</kbd
                  >
                </div>
              </div>

              <div
                class="mt-4 md:mt-6 p-3 rounded-lg"
                style="
                  background: rgba(59, 130, 246, 0.05);
                  border: 1px solid rgba(59, 130, 246, 0.1);
                "
              >
                <div class="flex items-start space-x-2">
                  <i
                    class="i-lucide-lightbulb w-4 h-4 mt-0.5 flex-shrink-0"
                    style="color: var(--accent-primary)"
                  ></i>
                  <div>
                    <p class="text-xs font-medium mb-1" style="color: var(--text-primary)">
                      Pro Tip
                    </p>
                    <p class="text-xs leading-relaxed" style="color: var(--text-secondary)">
                      Practice with your eyes closed! Generate content, listen to the audio, then
                      reveal to check your understanding.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>

  <!-- Chatbot-style button at bottom right (when minimized) -->
  <div class="fixed bottom-4 md:bottom-6 right-4 md:right-6 z-50">
    <Transition name="bubble">
      <div v-if="isMinimized" @click="expand" class="cursor-pointer group">
        <div
          class="bg-white/90 backdrop-blur-md border border-gray-200/50 rounded-full px-3 md:px-4 py-2 md:py-3 shadow-lg hover:shadow-xl transition-all duration-200 group-hover:scale-105"
          style="
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(10px);
            border-color: var(--border-light);
          "
        >
          <div
            class="flex items-center space-x-2 text-xs md:text-sm"
            style="color: var(--text-secondary)"
          >
            <i
              class="i-lucide-help-circle w-3 h-3 md:w-4 md:h-4"
              style="color: var(--accent-primary)"
            ></i>
            <span class="font-medium">Need Help?</span>
            <i class="i-lucide-chevron-up w-3 h-3 md:w-4 md:h-4"></i>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const isExpanded = ref(false)
const isMinimized = ref(false)
const MINIMIZED_KEY = 'kazu-dojo-about-minimized'

// Check user's previous state
onMounted(() => {
  const wasMinimized = localStorage.getItem(MINIMIZED_KEY)

  if (wasMinimized) {
    // User previously minimized - show minimized button
    isMinimized.value = true
  } else {
    // First time visitor - show expanded bubble
    isExpanded.value = true
  }
})

const expand = () => {
  isExpanded.value = true
  isMinimized.value = false
  // Clear minimized preference since they opened it
  localStorage.removeItem(MINIMIZED_KEY)
}

const minimize = () => {
  isExpanded.value = false
  isMinimized.value = true
  // Remember that user prefers it minimized
  localStorage.setItem(MINIMIZED_KEY, 'true')
}
</script>

<style scoped>
/* Bubble transition */
.bubble-enter-active,
.bubble-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: bottom right;
}

.bubble-enter-from {
  opacity: 0;
  transform: scale(0.8) translateY(20px);
}

.bubble-leave-to {
  opacity: 0;
  transform: scale(0.8) translateY(20px);
}

/* Accessibility helper */
.visually-hidden {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .bg-white\/90 {
    background: rgba(30, 41, 59, 0.9) !important;
  }

  .bg-white\/95 {
    background: rgba(30, 41, 59, 0.95) !important;
  }

  .hover\:bg-gray-100\/50:hover {
    background: rgba(71, 85, 105, 0.3) !important;
  }
}
</style>
