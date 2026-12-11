import { INTERACTIVE_SELECTORS } from '../composables/internal/interactiveAncestor.js'
import { FOCUSABLE_SELECTOR, focusElement, getFocusables } from '../layer/focus.js'

/**
 * 提示视口的焦点交接。
 *
 * 焦点从外面进到视口里（F6、Tab 或点击）时，记住它从哪来。某张提示开始离场而焦点
 * 还在它里面时，焦点交给还留着的提示里的第一个控件；一张都不剩，就还给进来之前的元素，
 * 不让焦点掉到 body 上。
 */
export interface ToastFocusHandoff {
  onFocusIn: (event: FocusEvent) => void
  /** 提示 `id` 开始离场。焦点在它里面时交出去，否则什么也不做。 */
  handoff: (id: string) => void
  /**
   * 把焦点从外面送进视口：落到最新一张提示的第一个控件上，没有控件就落到视口本身。
   * 焦点已经在视口里、或者视口不在页面上时什么也不做，返回 `false`。
   */
  enter: () => boolean
}

// 展开摘要（`<details>` 的第一个 `<summary>`）浏览器会放进 Tab 顺序。
const TOAST_FOCUSABLE_SELECTOR = `${FOCUSABLE_SELECTOR}, details > summary:first-child`

/**
 * `container` 里第一个能接住焦点的控件。只认控件（按钮、链接、表单项、展开摘要和控件角色），
 * 挂在不可聚焦元素上的控件角色、`tabindex="-1"` 和禁用的都跳过。
 */
export function firstToastControl(container: HTMLElement): HTMLElement | null {
  for (const candidate of container.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTORS)) {
    if (
      !candidate.matches(TOAST_FOCUSABLE_SELECTOR)
      || candidate.getAttribute('tabindex') === '-1'
      || candidate.hasAttribute('disabled')
      || candidate.getAttribute('aria-disabled') === 'true'
    ) {
      continue
    }
    return candidate
  }
  return null
}

export function createToastFocusHandoff(getViewport: () => HTMLElement | null): ToastFocusHandoff {
  let previous: HTMLElement | null = null

  return {
    onFocusIn(event) {
      const viewport = getViewport()
      const from = event.relatedTarget
      if (viewport != null && from instanceof HTMLElement && !viewport.contains(from))
        previous = from
    },
    handoff(id) {
      const viewport = getViewport()
      if (viewport == null)
        return
      const all = [...viewport.querySelectorAll<HTMLElement>('[data-toast-id]')]
      const index = all.findIndex(row => row.dataset.toastId === id)
      const row = all[index]
      if (row == null || !row.contains(viewport.ownerDocument.activeElement))
        return
      // 先看后面的提示，再看前面的；离场中的不接。
      const neighbors = [...all.slice(index + 1), ...all.slice(0, index).reverse()]
        .filter(candidate => !candidate.hasAttribute('data-toast-exiting'))
      for (const neighbor of neighbors) {
        const target = getFocusables(neighbor)[0]
        if (target != null && focusElement(target))
          return
      }
      if (previous?.isConnected)
        previous.focus({ preventScroll: true })
    },
    enter() {
      const viewport = getViewport()
      if (viewport == null)
        return false
      const active = viewport.ownerDocument.activeElement
      if (active != null && viewport.contains(active))
        return false
      // 记下出发点，最后一张提示关掉时焦点回到这里。
      if (active instanceof HTMLElement)
        previous = active
      // 最新的提示排在 DOM 最后；正在离场的不接焦点。
      const rows = [...viewport.querySelectorAll<HTMLElement>('[data-toast-id]:not([data-toast-exiting])')]
      const newest = rows[rows.length - 1]
      const target = (newest == null ? null : firstToastControl(newest)) ?? viewport
      target.focus()
      return true
    },
  }
}
