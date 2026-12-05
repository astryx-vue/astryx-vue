/**
 * `tabBehavior: 'pageOrder'` 的焦点顺序（上游 usePopover 的 `'pageOrder'`）。
 *
 * 浮层不圈住 Tab：Tab 按页面顺序走，浮层排在它的触发器后面（没有触发器时排在能聚焦的
 * 锚点后面），就像浏览器把 popover 放在调用者后面那样。浮层的内容挂在 body 末尾，
 * 所以这里在文档上拦下四种 Tab，把顺序接起来：
 * - 调用者上按 Tab：进浮层的第一个控件；
 * - 浮层最后一个控件上按 Tab：去调用者在页面里的下一个停靠点；
 * - 浮层第一个控件（或浮层自己）上按 Shift+Tab：回调用者；
 * - 调用者后面那个停靠点上按 Shift+Tab：进浮层的最后一个控件。
 * 浮层外面按的 Tab 从不被拉进浮层，除了正好在调用者上的那一下。没有调用者时浮层留在
 * 自己的 DOM 位置，这里什么都不做。
 *
 * 同时记录焦点是否在浮层的 Escape 范围里：浮层里，或在锚点、触发器上或里面。
 */
import type { Ref } from 'vue'
import { onScopeDispose, shallowRef, watch } from 'vue'
import { focusablesIn } from '../composables/internal/focusRegion.js'

export interface PopoverPageOrderOptions {
  /** 浮层开着并且是 `'pageOrder'`。 */
  isActive: () => boolean
  /** 浮层元素。 */
  surface: () => HTMLElement | null
  /** 浮层在焦点顺序里跟在谁后面；null 表示留在自己的 DOM 位置。 */
  invoker: () => HTMLElement | null
  /** 浮层之外也算 Escape 范围的元素：锚点和触发器。 */
  scope: () => Array<HTMLElement | null>
}

export interface PopoverPageOrder {
  /** 焦点在浮层的 Escape 范围里。 */
  isFocusInScope: Ref<boolean>
}

function tabStops(container: HTMLElement): HTMLElement[] {
  return focusablesIn(container).filter(element => element.tabIndex >= 0)
}

export function usePopoverPageOrder(options: PopoverPageOrderOptions): PopoverPageOrder {
  const isFocusInScope = shallowRef(false)
  let stop: (() => void) | null = null

  function readScope(doc: Document): void {
    const active = doc.activeElement
    isFocusInScope.value = active != null
      && [options.surface(), ...options.scope()].some(scope => scope != null && scope.contains(active))
  }

  /** 页面里的停靠点，不含浮层自己的。 */
  function pageStops(doc: Document, surface: HTMLElement): HTMLElement[] {
    return doc.body == null ? [] : tabStops(doc.body).filter(element => !surface.contains(element))
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)
      return
    const surface = options.surface()
    const invoker = options.invoker()
    if (surface == null || invoker == null)
      return
    const doc = surface.ownerDocument
    const active = doc.activeElement as HTMLElement | null
    if (active == null)
      return
    const inside = tabStops(surface)
    const isInSurface = surface.contains(active)
    let target: HTMLElement | undefined
    if (!event.shiftKey) {
      if (active === invoker) {
        target = inside[0]
      }
      else if (isInSurface && (inside.length === 0 || active === inside.at(-1))) {
        const page = pageStops(doc, surface)
        target = page[page.indexOf(invoker) + 1]
      }
    }
    else if (isInSurface) {
      if (active === surface || active === inside[0])
        target = invoker
    }
    else {
      const page = pageStops(doc, surface)
      const index = page.indexOf(active)
      if (index > 0 && page[index - 1] === invoker)
        target = inside.at(-1)
    }
    if (target == null)
      return
    event.preventDefault()
    target.focus()
  }

  function start(): void {
    const doc = options.surface()?.ownerDocument ?? (typeof document === 'undefined' ? null : document)
    if (doc == null)
      return
    const onFocus = (): void => readScope(doc)
    doc.addEventListener('keydown', onKeyDown, true)
    doc.addEventListener('focusin', onFocus, true)
    doc.addEventListener('focusout', onFocus, true)
    readScope(doc)
    stop = () => {
      doc.removeEventListener('keydown', onKeyDown, true)
      doc.removeEventListener('focusin', onFocus, true)
      doc.removeEventListener('focusout', onFocus, true)
    }
  }

  function end(): void {
    stop?.()
    stop = null
    isFocusInScope.value = false
  }

  watch(options.isActive, (active) => {
    end()
    if (active)
      start()
  }, { immediate: true, flush: 'post' })

  onScopeDispose(end)

  return { isFocusInScope }
}
