import { onMounted, onUnmounted } from 'vue'
import { useSettingsStore } from '@/stores/settings'

const CONTROLS = 'button, a, input, select, textarea'

/**
 * Space and Z shortcuts for practising. They can be turned off, because single-key shortcuts get in
 * the way of speech input.
 *
 * Space also has a normal job: pressing the focused button or opening the focused list. Someone who
 * tabbed to a control gets that. After a mouse click, the control only happens to have focus, so
 * Space stays a shortcut.
 */
export function usePracticeShortcuts(actions: { space: () => void; z: () => void }) {
  const { general } = useSettingsStore()
  let navigatesByKeyboard = false

  function onPointerDown() {
    navigatesByKeyboard = false
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab') navigatesByKeyboard = true
    if (!general.shortcuts || event.ctrlKey || event.metaKey || event.altKey) return
    if (document.querySelector('dialog[open]')) return

    if (event.code === 'Space') {
      const control = (event.target as Element).closest<HTMLElement>(CONTROLS)
      if (control && navigatesByKeyboard) return
      control?.blur()
      event.preventDefault()
      if (!event.repeat) actions.space()
    } else if (event.key.toLowerCase() === 'z' && !event.repeat) {
      actions.z()
    }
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
