import type { MaybeRefOrGetter, Ref } from 'vue'
import { ref, toValue, watch } from 'vue'
import { enclosingToolbar } from '../utils/enclosingToolbar.js'
import { isRtlElement } from '../utils/isRtlElement'
import { shouldDeferToCaret } from './internal/listFocusCaret.js'

/**
 * 一维列表的方向。
 * - `horizontal`：左右方向键
 * - `vertical`：上下方向键
 * - `both`：四个方向键都按 DOM 顺序走
 */
export type ListFocusOrientation = 'horizontal' | 'vertical' | 'both'

export interface UseListFocusOptions {
  /**
   * 列表里可聚焦项的选择器。
   * @default '[role="menuitem"]'
   */
  itemSelector?: string
  /**
   * 列表边界。子菜单画在父菜单里面时，用它把两边的项和按键分开。
   * 菜单一般传 `[role="menu"]`。平铺列表不用传。
   */
  boundarySelector?: string
  /**
   * 到头之后是否绕回另一头。位于 `role="toolbar"` 行内（不在 popover 或 dialog 中）
   * 的列表在工具栏自己的方向键上不环绕：首尾边缘让渡事件给外层工具栏。
   * @default true
   */
  wrap?: boolean
  /** 按下 Escape 时调用。传了才会吃掉这个键。 */
  onEscape?: () => void
  /**
   * 导航方向。
   * @default 'vertical'
   */
  orientation?: MaybeRefOrGetter<ListFocusOrientation>
  /**
   * Home / End 是否跳到第一项 / 最后一项。
   * @default true
   */
  hasHomeEnd?: boolean
  /**
   * PageDown / PageUp 是否按视口翻页。不滚动的列表里它们等于 End / Home。
   * @default false
   */
  hasPaging?: boolean
  /**
   * 是否由这里管理 roving tabindex：只有一项是 `tabindex="0"`，其余是 `-1`。
   * @default false
   */
  hasRovingTabIndex?: boolean
  /**
   * 方向键是否让给嵌在列表里的文本框。光标不在移动方向的边界上时不抢。
   * @default false
   */
  hasCaretGuard?: boolean
  /**
   * 所有项都禁用时是否仍保留一个 Tab 停靠点（同上游 `oneTabStopAmong`）。
   * 给禁用时仍可聚焦的项用，比如一组禁用的 Button：不开的话整组要么掉出 Tab 顺序，
   * 要么每个成员各占一个停靠点。只在 `hasRovingTabIndex` 打开时生效。
   * @default false
   */
  hasDisabledTabStop?: boolean
  /**
   * 方向键、Home/End 与翻页是否到达 `aria-disabled="true"` 的项（原生 `disabled` 无法聚焦仍跳过）。
   * `focusFirst`/`focusLast` 仍跳过所有禁用项。
   * @default false
   */
  reachesDisabledItems?: boolean
  /**
   * 当 `aria-disabled="true"` 的项正持有焦点且 `tabindex="0"` 时保留其唯一 Tab 停靠点，
   * 但初次进入时仍落在第一个可用项上。
   * @default false
   */
  keepsDisabledStop?: boolean
  /**
   * 自定义 roving tabindex 停靠点优先级顺序（返回列表项数组，首个为唯一 `tabindex="0"`）。
   */
  tabStopOrder?: (list: HTMLElement) => readonly HTMLElement[]
}

export interface ListFocus {
  /** 绑到列表容器上。 */
  listRef: Ref<HTMLElement | null>
  handleKeyDown: (event: KeyboardEvent) => void
  /** roving tabindex 打开时，点击或程序聚焦后把 tab 停靠点对齐到当前项。 */
  handleFocus: (event: FocusEvent) => void
  focusItem: (index: number) => void
  /** 聚焦第一个可用项。没有可用项时返回 false。 */
  focusFirst: () => boolean
  /** 聚焦最后一个可用项。没有可用项时返回 false。 */
  focusLast: () => boolean
  /** 这个按键是不是属于当前这一层。没配 boundarySelector 时恒为 true。 */
  ownsEvent: (event: KeyboardEvent) => boolean
  /** 当前这一层、DOM 顺序上的项，含禁用项，不含藏起来的项。 */
  getItems: () => HTMLElement[]
}

function isHiddenWithin(el: HTMLElement, listEl: HTMLElement): boolean {
  const hidden = el.parentElement?.closest('[hidden],[inert]')
  return hidden != null && hidden !== listEl && listEl.contains(hidden)
}

/**
 * 对应原版 Astryx 的 `hooks/useListFocus`。
 *
 * 一维方向键焦点：菜单、工具栏、侧栏、树列表这类「一行一项」的集合。
 * 默认只移动 DOM 焦点，不改 tabindex。`hasRovingTabIndex` 打开后，
 * 由这里维持唯一的 tab 停靠点。横向时会看容器的书写方向，RTL 里左右对调。
 */
export function useListFocus(options: UseListFocusOptions = {}): ListFocus {
  const {
    itemSelector = '[role="menuitem"]',
    boundarySelector,
    wrap = true,
    onEscape,
    hasHomeEnd = true,
    hasPaging = false,
    hasRovingTabIndex = false,
    hasCaretGuard = false,
    hasDisabledTabStop = false,
    reachesDisabledItems = false,
    keepsDisabledStop = false,
    tabStopOrder,
  } = options

  const listRef = ref<HTMLElement | null>(null)

  function isNativelyDisabled(el: HTMLElement): boolean {
    return (el as HTMLButtonElement).disabled === true || el.hasAttribute('disabled')
  }

  function isItemDisabled(el: HTMLElement): boolean {
    return el.getAttribute('aria-disabled') === 'true' || isNativelyDisabled(el)
  }

  function isSkippedByKeys(el: HTMLElement): boolean {
    return isNativelyDisabled(el) || (!reachesDisabledItems && isItemDisabled(el))
  }

  function isToolbarKey(listEl: HTMLElement | null, key: string): boolean {
    if (listEl == null || listEl.matches('[role="toolbar"]'))
      return false
    const owner = enclosingToolbar(listEl)
    if (owner == null)
      return false
    return owner.getAttribute('aria-orientation') === 'vertical'
      ? key === 'ArrowDown' || key === 'ArrowUp'
      : key === 'ArrowLeft' || key === 'ArrowRight'
  }

  function getItems(): HTMLElement[] {
    const listEl = listRef.value
    if (listEl == null)
      return []
    const matched = Array.from(listEl.querySelectorAll<HTMLElement>(itemSelector))
      .filter(el => !isHiddenWithin(el, listEl))
    if (boundarySelector == null)
      return matched
    return matched.filter(el => el.closest(boundarySelector) === listEl)
  }

  function ownsEvent(event: KeyboardEvent): boolean {
    const listEl = listRef.value
    if (listEl == null || boundarySelector == null)
      return true
    const target = event.target
    if (!(target instanceof Element))
      return true
    return target.closest(boundarySelector) === listEl
  }

  function findIndexBy(items: HTMLElement[], start: number, step: 1 | -1, shouldWrap: boolean, skip: (el: HTMLElement) => boolean): number {
    const count = items.length
    if (count === 0)
      return -1
    let index = start
    for (let i = 0; i < count; i++) {
      if (index < 0 || index >= count) {
        if (!shouldWrap)
          return -1
        index = (index + count) % count
      }
      const item = items[index]
      if (item != null && !skip(item))
        return index
      index += step
    }
    return -1
  }

  function findEnabledIndex(items: HTMLElement[], start: number, step: 1 | -1, shouldWrap: boolean): number {
    return findIndexBy(items, start, step, shouldWrap, isItemDisabled)
  }

  function getCurrentIndex(): number {
    const items = getItems()
    const active = document.activeElement
    return items.findIndex(item => item === active || item.contains(active))
  }

  function setTabIndex(el: HTMLElement, value: 0 | -1): void {
    if (el.getAttribute('tabindex') !== String(value))
      el.setAttribute('tabindex', String(value))
  }

  function syncTabStops(): void {
    const listEl = listRef.value
    const items = getItems()
    if (listEl == null || items.length === 0)
      return
    let tabbable: HTMLElement | undefined
    if (tabStopOrder != null) {
      tabbable = tabStopOrder(listEl)[0]
    }
    else {
      const enabled = items.filter(el => !isItemDisabled(el))
      const candidates = enabled.length > 0 ? enabled : hasDisabledTabStop ? items : []
      if (candidates.length === 0)
        return
      const active = listEl.ownerDocument.activeElement
      const held = keepsDisabledStop
        ? items.find(el =>
            el.getAttribute('tabindex') === '0'
            && !isNativelyDisabled(el)
            && active != null
            && (el === active || el.contains(active)),
          )
        : undefined
      tabbable = held ?? candidates.find(el => el.getAttribute('tabindex') === '0') ?? candidates[0]
    }
    if (tabbable == null)
      return
    for (const el of items)
      setTabIndex(el, el === tabbable ? 0 : -1)
  }

  function focusIndex(items: HTMLElement[], index: number): void {
    const target = items[index]
    if (target == null)
      return
    if (hasRovingTabIndex && tabStopOrder == null) {
      for (const el of items)
        setTabIndex(el, el === target ? 0 : -1)
    }
    target.focus()
  }

  function focusItem(index: number): void {
    const items = getItems()
    if (items.length === 0)
      return
    focusIndex(items, Math.max(0, Math.min(index, items.length - 1)))
  }

  function focusFirst(): boolean {
    const items = getItems()
    const index = findEnabledIndex(items, 0, 1, false)
    if (index === -1)
      return false
    focusIndex(items, index)
    return true
  }

  function focusLast(): boolean {
    const items = getItems()
    const index = findEnabledIndex(items, items.length - 1, -1, false)
    if (index === -1)
      return false
    focusIndex(items, index)
    return true
  }

  function focusPage(direction: 1 | -1): void {
    const container = listRef.value
    const items = getItems()
    if (container == null || items.length === 0)
      return
    const currentIndex = getCurrentIndex()
    const reachableIndices = items
      .map((item, index) => (isSkippedByKeys(item) ? -1 : index))
      .filter(index => index !== -1)
    if (reachableIndices.length === 0)
      return

    function edgeVisible(): number {
      const bounds = container!.getBoundingClientRect()
      const visible = reachableIndices.filter((index) => {
        const rect = items[index]!.getBoundingClientRect()
        return rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
      })
      if (visible.length === 0)
        return -1
      return direction === 1 ? visible[visible.length - 1]! : visible[0]!
    }

    function isAhead(index: number): boolean {
      return currentIndex === -1 || (direction === 1 ? index > currentIndex : index < currentIndex)
    }

    if (currentIndex === -1 && direction === -1) {
      focusFirst()
      return
    }

    let target = edgeVisible()
    if (target === -1 || !isAhead(target)) {
      container.scrollTop += direction * container.clientHeight
      target = edgeVisible()
      if (target === -1 || !isAhead(target)) {
        const pageSize = Math.max(1, reachableIndices.filter((index) => {
          const bounds = container.getBoundingClientRect()
          const rect = items[index]!.getBoundingClientRect()
          return rect.height > 0 && rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1
        }).length)
        const position = reachableIndices.indexOf(currentIndex)
        const from = position === -1 ? (direction === 1 ? -1 : reachableIndices.length) : position
        const next = Math.max(0, Math.min(reachableIndices.length - 1, from + direction * pageSize))
        target = reachableIndices[next] ?? -1
      }
    }

    if (target !== -1 && target !== currentIndex)
      focusIndex(items, target)
  }

  function handleFocus(event: FocusEvent): void {
    if (!hasRovingTabIndex)
      return
    if (tabStopOrder != null) {
      syncTabStops()
      return
    }
    const items = getItems()
    const target = event.target
    if (!(target instanceof Node)) {
      syncTabStops()
      return
    }
    const match = items.find(item => item === target || item.contains(target))
    const canHold = match != null && (keepsDisabledStop ? !isNativelyDisabled(match) : !isItemDisabled(match))
    if (canHold) {
      for (const item of items)
        setTabIndex(item, item === match ? 0 : -1)
      return
    }
    syncTabStops()
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey)
      return
    if (!ownsEvent(event))
      return

    if (event.key === 'Escape') {
      if (onEscape != null) {
        event.preventDefault()
        onEscape()
      }
      return
    }

    const orientation = toValue(options.orientation ?? 'vertical')
    const horizontal = orientation === 'horizontal' || orientation === 'both'
    const vertical = orientation === 'vertical' || orientation === 'both'
    const nextKeys: string[] = []
    const prevKeys: string[] = []
    if (horizontal) {
      const rtl = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
        ? isRtlElement(listRef.value)
        : false
      nextKeys.push(rtl ? 'ArrowLeft' : 'ArrowRight')
      prevKeys.push(rtl ? 'ArrowRight' : 'ArrowLeft')
    }
    if (vertical) {
      nextKeys.push('ArrowDown')
      prevKeys.push('ArrowUp')
    }

    const isNext = nextKeys.includes(event.key)
    const isPrev = prevKeys.includes(event.key)
    const isHome = hasHomeEnd && event.key === 'Home'
    const isEnd = hasHomeEnd && event.key === 'End'
    const isPageDown = hasPaging && event.key === 'PageDown'
    const isPageUp = hasPaging && event.key === 'PageUp'

    if (!isNext && !isPrev && !isHome && !isEnd && !isPageDown && !isPageUp)
      return

    if (hasCaretGuard && (shouldDeferToCaret(event.target, event.key) || shouldDeferToCaret(document.activeElement, event.key)))
      return

    const items = getItems()
    const currentIndex = getCurrentIndex()
    const isInToolbarRow = isToolbarKey(listRef.value, event.key)
    const wrapsHere = wrap && !isInToolbarRow

    if (isNext) {
      const from = currentIndex === -1 ? 0 : currentIndex + 1
      const next = findIndexBy(items, from, 1, wrapsHere, isSkippedByKeys)
      if (next !== -1)
        focusIndex(items, next)
      else if (isInToolbarRow)
        return
    }
    else if (isPrev) {
      const from = currentIndex === -1 ? items.length - 1 : currentIndex - 1
      const prev = findIndexBy(items, from, -1, wrapsHere, isSkippedByKeys)
      if (prev !== -1)
        focusIndex(items, prev)
      else if (isInToolbarRow)
        return
    }
    else if (isHome) {
      const first = findIndexBy(items, 0, 1, false, isSkippedByKeys)
      if (first !== -1)
        focusIndex(items, first)
    }
    else if (isEnd) {
      const last = findIndexBy(items, items.length - 1, -1, false, isSkippedByKeys)
      if (last !== -1)
        focusIndex(items, last)
    }
    else if (isPageDown) {
      focusPage(1)
    }
    else if (isPageUp) {
      focusPage(-1)
    }

    event.preventDefault()
  }

  if (hasRovingTabIndex) {
    watch(listRef, (el, _previous, onCleanup) => {
      if (el == null || typeof MutationObserver === 'undefined') {
        if (el != null)
          syncTabStops()
        return
      }
      syncTabStops()
      const observer = new MutationObserver(() => syncTabStops())
      observer.observe(el, {
        attributeFilter: ['disabled', 'aria-disabled', 'hidden', 'inert'],
        attributes: true,
        childList: true,
        subtree: true,
      })
      onCleanup(() => observer.disconnect())
    }, { immediate: true })
  }

  return {
    focusFirst,
    focusItem,
    focusLast,
    getItems,
    handleFocus,
    handleKeyDown,
    listRef,
    ownsEvent,
  }
}
