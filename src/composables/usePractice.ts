import { computed, onUnmounted, reactive, ref, shallowRef } from 'vue'
import type { Reading } from '@/japanese/reading'
import { speak, stopSpeech } from '@/services/tts'
import { usePracticeShortcuts } from './usePracticeShortcuts'

interface PracticeOptions<T> {
  generate: () => T
  format: (item: T) => string
  read: (item: T) => Reading
}

/** The practice loop: show an item, reveal its reading, play it, move on to the next. */
export function usePractice<T>({ generate, format, read }: PracticeOptions<T>) {
  const item = shallowRef(generate())
  const isRevealed = ref(false)
  const display = computed(() => format(item.value))
  const reading = computed(() => read(item.value))

  function next() {
    stopSpeech()
    isRevealed.value = false
    item.value = generate()
  }

  function reveal() {
    isRevealed.value = true
  }

  function playAudio() {
    if (isRevealed.value) void speak(reading.value.kana)
  }

  usePracticeShortcuts({
    space: () => (isRevealed.value ? next() : reveal()),
    z: playAudio,
  })
  onUnmounted(stopSpeech)

  return reactive({ display, reading, isRevealed, next, reveal, playAudio })
}

export type Practice = ReturnType<typeof usePractice>
