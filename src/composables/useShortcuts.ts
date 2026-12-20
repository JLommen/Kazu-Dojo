import { onMounted, onUnmounted } from 'vue'
import { useSettingsStore } from '@/stores/settings'

/** Controls that use Space or letters themselves. Links don't. */
const CONTROLS = 'button, input, select, textarea'

/**
 * Single-key shortcuts, by lowercase `event.key`. They can be turned off in the help, because they
 * get in the way of speech input.
 *
 * Keys also have a normal job: Space presses the focused button, and letters pick an option in a
 * list. Someone who tabbed to a control gets that. After a mouse click, the control only happens
 * to have focus, so the shortcuts keep working.
 */
export function useShortcuts(shortcuts: Record<string, () => void>) {
  const { general } = useSettingsStore()
  let navigatesByKeyboard = false

  function onPointerDown() {
    navigatesByKeyboard = false
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab') navigatesByKeyboard = true

    const action = shortcuts[event.key.toLowerCase()]
    if (!action || !general.shortcuts) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === ' ' && event.shiftKey) return // Scrolls up
    if (document.querySelector('dialog[open]')) return

    const control = (event.target as Element).closest<HTMLElement>(CONTROLS)
    if (control && navigatesByKeyboard) {
      const usesKey = event.key === ' ' || control.matches('select, textarea')
      if (usesKey) return
    } else {
      control?.blur()
    }

    event.preventDefault()
    if (!event.repeat) action()
  }

  onMounted(() => {
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
  })
  onUnmounted(() => {
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('keydown', onKeyDown)
  })
}
