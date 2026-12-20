import { computed, onUnmounted, reactive, ref, shallowRef, watch } from 'vue'
import type { Pattern } from '@/japanese/patterns'
import type { Reading } from '@/japanese/reading'
import { speak, stopSpeech } from '@/services/tts'
import { useMissedStore } from '@/stores/missed'
import { pickItem } from './pickItem'
import { useShortcuts } from './useShortcuts'

interface PracticeOptions<T> {
  generate: () => T
  format: (item: T) => string
  read: (item: T) => Reading
  /** What there is to learn in an item, to bring back what was missed. */
  patternsOf: (item: T) => Pattern[]
  /** Settings that decide what is generated. Changing them shows a new item right away. */
  regenerateOn: () => unknown
}

/** The practice loop: show an item, reveal its reading, say whether it was right, and repeat. */
export function usePractice<T>(options: PracticeOptions<T>) {
  const { format, read, patternsOf, regenerateOn } = options
  const missedStore = useMissedStore()

  const pick = (previous?: T) =>
    pickItem({ ...options, missed: Object.keys(missedStore.missed), previous })

  const item = shallowRef(pick())
  const isRevealed = ref(false)
  const display = computed(() => format(item.value))
  const reading = computed(() => read(item.value))

  function next() {
    stopSpeech()
    isRevealed.value = false
    item.value = pick(item.value)
  }

  function answer(correct: boolean) {
    if (!isRevealed.value) return
    missedStore.record(patternsOf(item.value), correct)
    next()
  }

  /** Reveals the reading, or counts it as correct if that was already done. */
  function advance() {
    if (isRevealed.value) answer(true)
    else isRevealed.value = true
  }

  const miss = () => answer(false)

  function listen() {
    void speak(reading.value.kana)
  }

  watch(regenerateOn, next, { deep: true })
  // Z was the original key for listening and still works
  useShortcuts({ ' ': advance, m: miss, l: listen, z: listen })
  onUnmounted(stopSpeech)

  return reactive({ display, reading, isRevealed, advance, miss, listen })
}

export type Practice = ReturnType<typeof usePractice>
