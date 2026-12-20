import { beforeEach, describe, expect, test } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { parseSettings, useSettingsStore } from '../settings'

const defaults = parseSettings(null)

describe('parseSettings', () => {
  test.each([null, '', 'not json', 'null', '[]', '{"number":null,"date":5}'])(
    'falls back to defaults for %j',
    (json) => {
      expect(parseSettings(json)).toEqual(defaults)
    },
  )

  test('keeps valid values and replaces invalid ones', () => {
    const { number, date } = parseSettings(
      JSON.stringify({
        number: { digitRange: [9, 2], format: 'west', counters: ['hon', 'gone'], showRomaji: 0 },
        date: { components: ['minute', 'day'], timeFormat: '12-hour', showFurigana: false },
        theme: 'auto',
      }),
    )
    expect(number).toMatchObject({
      digitRange: [1, 16],
      format: 'west',
      counters: ['hon'],
      showRomaji: true,
    })
    expect(date).toMatchObject({
      components: ['day', 'hour', 'minute'],
      timeFormat: '12-hour',
      showFurigana: false,
    })
  })
})

describe('settings store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  test('changes are saved and loaded again', async () => {
    const store = useSettingsStore()
    store.number.digitRange = [2, 4]
    store.date.components = ['hour']
    await nextTick()

    setActivePinia(createPinia())
    const reloaded = useSettingsStore()
    expect(reloaded.number.digitRange).toEqual([2, 4])
    expect(reloaded.date.components).toEqual(['hour'])
  })
})
