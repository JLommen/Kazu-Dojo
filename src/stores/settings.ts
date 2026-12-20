import { defineStore } from 'pinia'
import { reactive, watch } from 'vue'
import { COUNTERS, type CounterId } from '@/japanese/counters'
import {
  DATE_COMPONENTS,
  fillComponentGaps,
  type DateComponent,
  type TimeFormat,
} from '@/japanese/dates'
import { MAX_DIGITS, type NumberFormat } from '@/japanese/numbers'
import type { DigitRange } from '@/japanese/random'

interface ReadingSettings {
  showFurigana: boolean
  showRomaji: boolean
  panelOpen: boolean
}

export interface NumberSettings extends ReadingSettings {
  digitRange: DigitRange
  format: NumberFormat
  counters: CounterId[]
}

export interface DateSettings extends ReadingSettings {
  components: DateComponent[]
  timeFormat: TimeFormat
}

const STORAGE_KEY = 'kazu-dojo-settings'
const NUMBER_FORMATS: NumberFormat[] = ['jpn', 'fours', 'west', 'none']
const TIME_FORMATS: TimeFormat[] = ['24-hour', '12-hour']

type Saved = Record<string, unknown>

const asObject = (value: unknown): Saved =>
  typeof value === 'object' && value !== null ? (value as Saved) : {}

const asBoolean = (value: unknown, fallback: boolean) =>
  typeof value === 'boolean' ? value : fallback

const asOneOf = <T>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback

/** The allowed values that were saved, or undefined if a list was never saved. */
const asListOf = <T>(value: unknown, allowed: readonly T[]): T[] | undefined =>
  Array.isArray(value) ? allowed.filter((item) => value.includes(item)) : undefined

function asDigitRange(value: unknown): DigitRange {
  if (Array.isArray(value) && value.length === 2 && value.every(Number.isInteger)) {
    const [min, max] = value as DigitRange
    if (min >= 1 && min <= max && max <= MAX_DIGITS) return [min, max]
  }
  return [1, MAX_DIGITS]
}

const asReadingSettings = (saved: Saved): ReadingSettings => ({
  showFurigana: asBoolean(saved.showFurigana, true),
  showRomaji: asBoolean(saved.showRomaji, true),
  panelOpen: asBoolean(saved.panelOpen, true),
})

/** Turns whatever was saved into valid settings, using defaults for anything missing or invalid. */
export function parseSettings(json: string | null): { number: NumberSettings; date: DateSettings } {
  let saved: Saved = {}
  try {
    saved = asObject(JSON.parse(json ?? '{}'))
  } catch {
    // Unreadable settings are replaced by the defaults
  }
  const number = asObject(saved.number)
  const date = asObject(saved.date)
  const components = fillComponentGaps(asListOf(date.components, DATE_COMPONENTS) ?? [])

  return {
    number: {
      digitRange: asDigitRange(number.digitRange),
      format: asOneOf(number.format, NUMBER_FORMATS, 'jpn'),
      counters:
        asListOf(
          number.counters,
          COUNTERS.map((counter) => counter.id),
        ) ?? [],
      ...asReadingSettings(number),
    },
    date: {
      components: components.length > 0 ? components : ['year', 'month', 'day'],
      timeFormat: asOneOf(date.timeFormat, TIME_FORMATS, '24-hour'),
      ...asReadingSettings(date),
    },
  }
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // Storage can be blocked by the browser
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = reactive(parseSettings(readStorage()))

  watch(
    settings,
    () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      } catch (error) {
        console.error('Failed to save settings:', error)
      }
    },
    { deep: true },
  )

  return { number: settings.number, date: settings.date }
})
