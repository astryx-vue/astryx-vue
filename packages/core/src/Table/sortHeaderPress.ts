import type { TableSortContribution } from './types.js'
import { hasInteractiveAncestor, hasTextSelection } from '../composables/useClickableContainer.js'

/** 从这些元素开始的按压不算表头格的按压：拖动改列宽结束时浏览器会在格子上补一次点击。 */
const IGNORED_PRESS_SELECTOR = '[data-resize-handle]'

/** 表头里的筛选控件区：整块归筛选控件，点输入框外框（例如 NumberInput 的边框内侧）也不排序。 */
const FILTER_SELECTOR = '.astryx-table__filter'

/** 点在元素的内边距（含边框）里，而不在内容盒里。 */
function inPadding(element: HTMLElement, x: number, y: number): boolean {
  const box = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  const edge = (side: 'Top' | 'Right' | 'Bottom' | 'Left'): number =>
    (Number.parseFloat(style[`padding${side}`]) || 0) + (Number.parseFloat(style[`border${side}Width`]) || 0)
  return x < box.left + edge('Left')
    || x > box.right - edge('Right')
    || y < box.top + edge('Top')
    || y > box.bottom - edge('Bottom')
}

export interface SortHeaderPress {
  /** 绑在表头格的捕获阶段，记下这次按压从哪开始、用的什么指针。 */
  onPointerdownCapture: (event: PointerEvent) => void
  /** 绑在表头格上：按压落在格子本身（标签、空白处）时排序，落在格子里的控件上时归那个控件。 */
  onClick: (event: MouseEvent, sort: TableSortContribution) => void
}

/**
 * 可排序列的表头格是排序按钮的可点容器，规则和 core 的 useClickableContainer 一致：
 * 点标签排序；点表头自己放的按钮、链接、筛选控件等不排序；格子内边距只放大手指的点击区，
 * 鼠标和笔点在内边距里不排序；拖动改列宽结束在格子里也不排序。
 */
export function createSortHeaderPress(): SortHeaderPress {
  let press = { pointerType: '', isIgnored: false }

  function onPointerdownCapture(event: PointerEvent): void {
    const target = event.target
    press = {
      pointerType: event.pointerType,
      isIgnored: target instanceof Element && target.closest(IGNORED_PRESS_SELECTOR) != null,
    }
  }

  function onClick(event: MouseEvent, sort: TableSortContribution): void {
    const current = press
    press = { pointerType: '', isIgnored: false }
    const cell = event.currentTarget
    const target = event.target
    if (event.defaultPrevented || current.isIgnored || !(cell instanceof HTMLElement) || !(target instanceof Element))
      return
    if (target === cell && current.pointerType !== 'touch' && inPadding(cell, event.clientX, event.clientY))
      return
    if (hasTextSelection(cell))
      return
    if (target !== cell && (hasInteractiveAncestor(target, cell) || target.closest(FILTER_SELECTOR) != null))
      return
    sort.onClick(event)
  }

  return { onPointerdownCapture, onClick }
}
