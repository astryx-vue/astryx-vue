import { isEditableControl, pageSize, rowControls } from './gridDom.js'

export interface GridKeyContext {
  rowOrder: () => HTMLTableRowElement[]
  controlsOf: (row: HTMLTableRowElement) => Map<HTMLElement, string | null> | undefined
  focusRow: (row: HTMLTableRowElement, order: HTMLTableRowElement[]) => void
}

/** 处理焦点落在数据行 `<tr>` 本身时的网格键盘导航。`Enter` / `Space` 返回 false，不阻止默认行为。 */
export function handleGridRowKey(
  event: KeyboardEvent,
  row: HTMLTableRowElement,
  inlineEnd: string,
  context: GridKeyContext,
): boolean {
  const { key, ctrlKey, shiftKey } = event
  if (shiftKey || (ctrlKey && key !== 'Home' && key !== 'End'))
    return false
  const order = context.rowOrder()
  const index = order.indexOf(row)
  const moveTo = (target: number): void => {
    const next = order[Math.max(0, Math.min(order.length - 1, target))]
    if (next != null && next !== row)
      context.focusRow(next, order)
  }
  switch (key) {
    case 'ArrowDown':
      moveTo(index + 1)
      return true
    case 'ArrowUp':
      moveTo(index - 1)
      return true
    case 'Home':
      moveTo(0)
      return true
    case 'End':
      moveTo(order.length - 1)
      return true
    case 'PageDown':
      moveTo(index + pageSize(order, index, 1))
      return true
    case 'PageUp':
      moveTo(index - pageSize(order, index, -1))
      return true
    case inlineEnd: {
      const first = rowControls(row, context.controlsOf(row))[0]
      if (first == null)
        return false
      first.focus()
      return true
    }
    default:
      return false
  }
}

/** 处理焦点落在行内控件时的键盘导航。可编辑控件保留自身方向键，仅 Escape 回到行。 */
export function handleGridControlKey(
  event: KeyboardEvent,
  row: HTMLTableRowElement,
  control: HTMLElement,
  inlineEnd: string,
  inlineStart: string,
  context: GridKeyContext,
): boolean {
  const { key, ctrlKey, shiftKey } = event
  const controls = rowControls(row, context.controlsOf(row))
  const index = controls.indexOf(control)
  if (index === -1)
    return false
  if (key === 'Tab' && !ctrlKey) {
    if (!controls.some(isEditableControl))
      return false
    if (shiftKey) {
      const previous = controls[index - 1]
      if (previous != null)
        previous.focus()
      else
        row.focus()
      return true
    }
    const next = controls[index + 1]
    if (next == null)
      return false
    next.focus()
    return true
  }
  if (shiftKey || (ctrlKey && key !== 'Home' && key !== 'End'))
    return false
  if (isEditableControl(control)) {
    if (key === 'Escape') {
      row.focus()
      return true
    }
    return false
  }
  const order = context.rowOrder()
  const rowIndex = order.indexOf(row)
  const toRow = (target: number): void => {
    const next = order[Math.max(0, Math.min(order.length - 1, target))]
    if (next != null)
      context.focusRow(next, order)
  }
  switch (key) {
    case 'ArrowDown':
      toRow(rowIndex + 1)
      return true
    case 'ArrowUp':
      toRow(rowIndex - 1)
      return true
    case 'Home':
      if (ctrlKey)
        toRow(0)
      else
        controls[0]?.focus()
      return true
    case 'End':
      if (ctrlKey)
        toRow(order.length - 1)
      else
        controls[controls.length - 1]?.focus()
      return true
    case inlineEnd:
      controls[index + 1]?.focus()
      return true
    case inlineStart: {
      const previous = controls[index - 1]
      if (previous != null)
        previous.focus()
      else
        row.focus()
      return true
    }
    case 'Escape':
      row.focus()
      return true
    default:
      return false
  }
}
