import type { ComponentPublicInstance } from 'vue'
import { nextTick, watch } from 'vue'

/** Token 里能拿焦点的部件：动作链接或按钮，以及删除按钮。 */
const FOCUS_PARTS = ['.astryx-token-remove', '.astryx-token-action'] as const

/**
 * 链接 Token 禁用或恢复时，路由链接组件和普通 `<a>` 互换，里面的部件跟着重建。
 * 换之前焦点在 Token 里，换完后把焦点交给新的同一个部件（根、动作元素或删除按钮），
 * 不让它掉回页面；焦点本来在别处则不去抢。
 */
export function useTokenFocusHandoff(
  root: () => Element | ComponentPublicInstance | null,
  swapped: () => unknown,
): void {
  function element(): HTMLElement | null {
    const value = root()
    if (value instanceof HTMLElement)
      return value
    const el = (value as ComponentPublicInstance | null)?.$el
    return el instanceof HTMLElement ? el : null
  }

  watch(swapped, () => {
    const before = element()
    const active = before?.ownerDocument.activeElement
    if (before == null || !(active instanceof HTMLElement) || !before.contains(active))
      return
    const part = FOCUS_PARTS.find(selector => active.matches(selector))
    void nextTick(() => {
      const after = element()
      const target = part == null ? after : after?.querySelector<HTMLElement>(part)
      if (target != null && target !== active && !target.contains(target.ownerDocument.activeElement))
        target.focus({ preventScroll: true })
    })
  }, { flush: 'pre' })
}
