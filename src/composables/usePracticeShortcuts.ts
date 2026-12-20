import { onMounted, onUnmounted } from 'vue'

const CONTROLS = 'button, a, input, select, textarea'

/**
 * Space and Z shortcuts for practising.
 *
 * Space also has a normal job: pressing the focused button or ticking the focused option. Someone
 * who tabbed to a control gets that. After a mouse click, the control only happens to have focus,
 * so Space stays a shortcut.
 */
export function usePracticeShortcuts(actions: { space: () => void; z: () => void }) {
  let navigatesByKeyboard = false

  function onPointerDown() {
    navigatesByKeyboard = false
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab') navigatesByKeyboard = true
    if (event.ctrlKey || event.metaKey || event.altKey) return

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
