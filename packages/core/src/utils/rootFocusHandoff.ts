import type { ComponentPublicInstance } from 'vue'
import { nextTick, watch } from 'vue'

function toElement(value: unknown): HTMLElement | null {
  if (typeof HTMLElement === 'undefined')
    return null
  if (value instanceof HTMLElement)
    return value
  const el = (value as ComponentPublicInstance | null)?.$el
  return el instanceof HTMLElement ? el : null
}

/**
 * `swapped` 一变，组件的根元素可能换成另一种元素（禁用的链接退回普通 `<a>` 或 `<button>`，
 * 恢复时换回路由链接组件）。换之前焦点在旧根上或在它里面，换完后交给新根，不让它掉回页面；
 * 焦点本来在别处则不去抢。根没换时什么也不做。
 */
export function useRootFocusHandoff(root: () => unknown, swapped: () => unknown): void {
  watch(swapped, () => {
    const before = toElement(root())
    if (before == null || !before.contains(before.ownerDocument.activeElement))
      return
    void nextTick(() => {
      const after = toElement(root())
      if (after != null && after !== before && !after.contains(after.ownerDocument.activeElement))
        after.focus({ preventScroll: true })
    })
  }, { flush: 'pre' })
}
