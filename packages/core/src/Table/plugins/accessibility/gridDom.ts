import type { FocusWithin } from '../../../composables/internal/focusLeaving.js'
import {
  FOCUSABLE_SELECTOR,
  isInsideHiddenWrapper,
  isTabStopValue,
  isVisiblyFocusable,
} from '../../../layer/focus.js'
import {
  containsAlongFlatTree,
  deepActiveElement,
  parentAcrossShadow,
} from '../../../utils/flatTree.js'

const TEXT_ENTRY_TYPES = new Set([
  'text',
  'search',
  'url',
  'tel',
  'email',
  'password',
  'number',
  'date',
  'datetime-local',
  'month',
  'time',
  'week',
  'range',
])

const EDITABLE_ROLES = new Set([
  'textbox',
  'searchbox',
  'combobox',
  'slider',
  'spinbutton',
])

/** 网格行内需要监视动态变化（增删、禁隐、tabindex 改动）的 MutationObserver 选项。 */
export const GRID_OBSERVED_MUTATIONS: MutationObserverInit = {
  childList: true,
  subtree: true,
  attributes: true,
  attributeOldValue: true,
  attributeFilter: ['tabindex', 'disabled', 'hidden', 'inert'],
}

/** 方向键、Home、End 和可打印字符归自身处理的控件。 */
export function isEditableControl(element: HTMLElement): boolean {
  const role = element.getAttribute('role')
  if (role != null && EDITABLE_ROLES.has(role))
    return true
  if (element.isContentEditable || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT')
    return true
  if (element.tagName === 'INPUT')
    return TEXT_ENTRY_TYPES.has((element as HTMLInputElement).type)
  return false
}

/** 按文档顺序查找行内匹配选择器的元素，包含开放 shadow root 中的控件。 */
export function queryRow(
  row: HTMLTableRowElement,
  selector: string,
  shadowRoots?: ShadowRoot[],
): HTMLElement[] {
  const found: HTMLElement[] = []
  const visit = (parent: ParentNode): void => {
    for (const child of Array.from(parent.children)) {
      if (child.matches(selector))
        found.push(child as HTMLElement)
      if (child.shadowRoot != null) {
        shadowRoots?.push(child.shadowRoot)
        visit(child.shadowRoot)
      }
      visit(child)
    }
  }
  visit(row)
  return found
}

/** 元素在行内当前是否可参与聚焦管理（未被禁用、未处于 hidden/inert 祖先内，跨越开放 shadow root）。 */
export function isCandidate(row: HTMLTableRowElement, element: HTMLElement): boolean {
  if (element === row || element.matches(':disabled'))
    return false
  for (let node: Node | null = element; node != null; node = parentAcrossShadow(node)) {
    if (node instanceof Element && (node.hasAttribute('hidden') || node.hasAttribute('inert')))
      return false
    if (node === row)
      break
  }
  return true
}

/** 当前时刻行内可聚焦的控件列表，按 DOM 顺序排列（含已被网格托管但原本可停靠的控件）。 */
export function rowControls(
  row: HTMLTableRowElement,
  managed: Map<HTMLElement, string | null> | undefined,
): HTMLElement[] {
  return queryRow(row, `${FOCUSABLE_SELECTOR}, [tabindex]`).filter((element) => {
    if (!isCandidate(row, element) || !isVisiblyFocusable(element) || isInsideHiddenWrapper(element, row, parentAcrossShadow))
      return false
    if (typeof element.checkVisibility === 'function' && !element.checkVisibility())
      return false
    if (managed?.has(element))
      return isTabStopValue(managed.get(element) ?? null)
    return element.matches(FOCUSABLE_SELECTOR)
  })
}

/** 在单元格在行中的位置，用于绘制行内嵌聚焦环的各条边。 */
export function cellRingPosition(columnIndex: number, columnCount: number): 'only' | 'first' | 'last' | 'middle' {
  const isFirst = columnIndex === 0
  const isLast = columnIndex === columnCount - 1
  if (isFirst && isLast)
    return 'only'
  if (isFirst)
    return 'first'
  if (isLast)
    return 'last'
  return 'middle'
}

/** 计算 PageUp / PageDown 一次跨越的可见行数（至少 1 行）。 */
export function pageSize(order: HTMLTableRowElement[], from: number, step: 1 | -1): number {
  const row = order[from]
  if (row == null)
    return 1
  const view = row.ownerDocument.defaultView
  let top = 0
  let bottom = view?.innerHeight ?? 0
  const visible = (() => {
    if (view != null) {
      for (let ancestor = row.parentElement; ancestor != null; ancestor = ancestor.parentElement) {
        const overflow = view.getComputedStyle(ancestor).overflowY
        if (overflow === 'auto' || overflow === 'scroll') {
          const rect = ancestor.getBoundingClientRect()
          top = Math.max(top, rect.top)
          bottom = Math.min(bottom, rect.bottom)
        }
      }
    }
    return Math.max(0, bottom - top)
  })()
  let used = 0
  let count = 0
  for (let i = from + step; i >= 0 && i < order.length; i += step) {
    const height = order[i]!.getBoundingClientRect().height
    if (count > 0 && used + height > visible)
      break
    used += height
    count++
  }
  return Math.max(1, count)
}

/** 若当前焦点（含开放 shadow root 内）位于该行内部，则记录下来用于行卸载后的焦点修复。 */
export function noteRowFocusWithin(row: HTMLTableRowElement): FocusWithin | null {
  const active = deepActiveElement(row.ownerDocument)
  if (active == null || !containsAlongFlatTree(row, active))
    return null
  return { element: active, container: row }
}
