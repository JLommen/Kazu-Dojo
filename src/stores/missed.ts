import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { Pattern } from '@/japanese/patterns'

const STORAGE_KEY = 'kazu-dojo-missed'

/** How often a missed pattern has to be answered correctly before it stops coming back. */
const TIMES_TO_REPEAT = 2

type Missed = Record<Pattern, number>

/** Keeps the valid entries of whatever was saved. */
export function parseMissed(json: string | null): Missed {
  try {
    const saved: unknown = JSON.parse(json ?? '{}')
    if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return {}
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([, times]) => Number.isInteger(times) && times >= 1 && times <= TIMES_TO_REPEAT,
      ),
    )
  } catch {
    return {}
  }
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // Storage can be blocked by the browser
  }
}

/** The patterns someone missed, with how many correct answers each still needs. */
export const useMissedStore = defineStore('missed', () => {
  const missed = ref<Missed>(parseMissed(readStorage()))
  const count = computed(() => Object.keys(missed.value).length)

  function record(patterns: Pattern[], correct: boolean) {
    const updated = { ...missed.value }
    for (const pattern of patterns) {
      if (!correct) updated[pattern] = TIMES_TO_REPEAT
      else if ((updated[pattern] ?? 0) > 1) updated[pattern]!--
      else delete updated[pattern]
    }
    missed.value = updated
  }

  function clear() {
    missed.value = {}
  }

  watch(missed, (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch (error) {
      console.error('Failed to save missed patterns:', error)
    }
  })

  return { missed, count, record, clear }
})
