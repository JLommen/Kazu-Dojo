import { computed, onUnmounted, reactive, ref, shallowRef, watch } from 'vue'
import type { Reading } from '@/japanese/reading'
import { speak, stopSpeech } from '@/services/tts'
import { useShortcuts } from './useShortcuts'

interface PracticeOptions<T> {
  generate: () => T
  format: (item: T) => string
  read: (item: T) => Reading
  /** Settings that decide what is generated. Changing them shows a new item right away. */
  regenerateOn: () => unknown
}

/** The practice loop: show an item, reveal its reading, move on to the next. */
export function usePractice<T>({ generate, format, read, regenerateOn }: PracticeOptions<T>) {
  const item = shallowRef(generate())
  const isRevealed = ref(false)
  const display = computed(() => format(item.value))
  const reading = computed(() => read(item.value))

  function next() {
    stopSpeech()
    isRevealed.value = false
    item.value = generate()
  }

  /** Reveals the reading, or moves on if that was already done. */
  function advance() {
    if (isRevealed.value) next()
    else isRevealed.value = true
  }

  function listen() {
    void speak(reading.value.kana)
  }

  watch(regenerateOn, next, { deep: true })
  // Z was the original key for listening and still works
  useShortcuts({ ' ': advance, l: listen, z: listen })
  onUnmounted(stopSpeech)

  return reactive({ display, reading, isRevealed, advance, listen })
}

export type Practice = ReturnType<typeof usePractice>
