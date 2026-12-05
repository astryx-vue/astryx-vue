import type { Ref } from 'vue'
import { onBeforeUnmount, watch } from 'vue'

const EVENTS = ['resize', 'orientationchange'] as const

/** Calls `onResize` when the window resizes or turns, while `isOpen` holds. */
export function useOpenWindowResize(isOpen: Ref<boolean>, onResize: () => void): void {
  if (typeof window === 'undefined')
    return
  const stop = (): void => {
    for (const type of EVENTS)
      window.removeEventListener(type, onResize)
  }
  watch(isOpen, (open) => {
    stop()
    if (open) {
      for (const type of EVENTS)
        window.addEventListener(type, onResize)
    }
  }, { immediate: true })
  onBeforeUnmount(stop)
}
