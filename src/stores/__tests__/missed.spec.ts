import { beforeEach, describe, expect, test } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { parseMissed, useMissedStore } from '../missed'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('missed patterns', () => {
  test('a missed pattern needs two correct answers', () => {
    const store = useMissedStore()
    store.record(['hon:3', 'digits:1'], false)
    expect(store.count).toBe(2)

    store.record(['hon:3'], true)
    expect(store.missed).toEqual({ 'hon:3': 1, 'digits:1': 2 })
    store.record(['hon:3'], true)
    expect(store.missed).toEqual({ 'digits:1': 2 })
  })

  test('missing it again starts over, and correct answers add nothing', () => {
    const store = useMissedStore()
    store.record(['hon:3'], false)
    store.record(['hon:3'], true)
    store.record(['hon:3'], false)
    store.record(['mai:1'], true)
    expect(store.missed).toEqual({ 'hon:3': 2 })
  })

  test('they are saved, and can be cleared', async () => {
    useMissedStore().record(['hour:4'], false)
    await nextTick()
    setActivePinia(createPinia())
    const reloaded = useMissedStore()
    expect(reloaded.missed).toEqual({ 'hour:4': 2 })
    reloaded.clear()
    await nextTick()
    expect(localStorage.getItem('kazu-dojo-missed')).toBe('{}')
  })

  test.each([null, 'nope', '[1]', 'null', '{"a":0,"b":"2","c":99}'])(
    'ignores invalid %j',
    (json) => {
      expect(parseMissed(json)).toEqual({})
    },
  )
})
