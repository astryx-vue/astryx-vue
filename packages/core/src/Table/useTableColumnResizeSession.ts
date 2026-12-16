import type { HeldCell } from './columnResizeHold.js'
import type { ColumnResizeSnapshot } from './plugins/columnResize.js'
import type { TableColumn, TableColumnResizeContribution, TablePlugin } from './types.js'
import { holdCell, holdCellWidth, releaseCell, restoreCell } from './columnResizeHold.js'
import { columnHeaderText } from './headerText.js'
import { columnResizeDirectionSign, columnResizeStep, resizeColumnWidths } from './plugins/columnResize.js'

interface ResizeState {
  snapshots: ColumnResizeSnapshot[]
  resizeIndex: number
  neighborIndex: number | null
  tableWidth: number
  /** 横向位移的符号。RTL 下拖右边等于变小。 */
  direction: 1 | -1
  elements: Map<string, HTMLElement>
}

export interface TableColumnResizeSession {
  startResize: (event: PointerEvent, column: TableColumn) => void
  onResizeKeydown: (event: KeyboardEvent, column: TableColumn) => void
  resizeLabel: (column: TableColumn) => string
}

/**
 * 表头列宽把手的指针拖动和键盘步进。
 * 宽度怎么分给相邻列由 `resizeColumnWidths` 决定，这里只负责会话和预览。
 */
export function useTableColumnResizeSession(options: {
  plugins: () => readonly TablePlugin[]
  contributions: () => ReadonlyMap<string, TableColumnResizeContribution | null>
  resizeColumnLabel: (header: string) => string
}): TableColumnResizeSession {
  function buildResizeState(cell: HTMLElement, column: TableColumn): ResizeState | null {
    const row = cell.parentElement
    if (row == null)
      return null
    const table = cell.closest('table')
    const contributions = options.contributions()
    const dragged = contributions.get(column.key)
    const snapshots: ColumnResizeSnapshot[] = []
    const elements = new Map<string, HTMLElement>()
    for (const child of Array.from(row.children)) {
      if (!(child instanceof HTMLElement))
        continue
      const key = child.dataset.column
      if (key == null)
        continue
      const contribution = contributions.get(key)
      if (contribution == null)
        continue
      const measured = child.getBoundingClientRect().width
      snapshots.push({
        key,
        initialWidth: contribution.currentWidth ?? (measured > 0 ? measured : 0),
        minWidth: contribution.minWidth,
        maxWidth: contribution.maxWidth,
      })
      elements.set(key, child)
    }
    const resizeIndex = snapshots.findIndex(item => item.key === column.key)
    if (resizeIndex < 0)
      return null
    return {
      snapshots,
      resizeIndex,
      neighborIndex: dragged?.neighborKey == null
        ? null
        : snapshots.findIndex(item => item.key === dragged.neighborKey),
      tableWidth: table?.getBoundingClientRect().width ?? 0,
      direction: columnResizeDirectionSign(getComputedStyle(cell).direction),
      elements,
    }
  }

  function applyResize(widths: number[], state: ResizeState): void {
    state.snapshots.forEach((snapshot, index) => {
      const element = state.elements.get(snapshot.key)
      const width = widths[index]
      if (element == null || width == null)
        return
      const pixels = `${width}px`
      element.style.width = pixels
      element.style.minWidth = pixels
      element.style.maxWidth = pixels
    })
  }

  /** 指针拖动的预览：每个格子按 `held` 的同一顺序固定宽度。 */
  function holdResize(widths: number[], held: readonly HeldCell[]): void {
    held.forEach((cell, index) => {
      const width = widths[index]
      if (width != null)
        holdCellWidth(cell, `${width}px`)
    })
  }

  /** 把变了的列交给插件。最后一列的宽度是算出来的（表格剩余空间），不归用户管。 */
  function reportResize(state: ResizeState, widths: number[]): void {
    const last = state.snapshots.length - 1
    const updates: Record<string, number> = {}
    state.snapshots.forEach((snapshot, index) => {
      const width = widths[index]
      if (index !== last && width != null)
        updates[snapshot.key] = width
    })
    if (Object.keys(updates).length === 0)
      return
    for (const plugin of options.plugins())
      plugin.onColumnResizeEnd?.(updates)
  }

  /** 键盘步进：直接把结果写到表头，再交给插件。 */
  function commitResize(state: ResizeState, delta: number): void {
    const widths = resizeColumnWidths(state, delta)
    applyResize(widths, state)
    reportResize(state, widths)
  }

  /** 按列头的可见文字命名，函数式列头也读它渲染出的文字；读不到文字才用列 key。 */
  function resizeLabel(column: TableColumn): string {
    return options.resizeColumnLabel(columnHeaderText(column))
  }

  function startResize(event: PointerEvent, column: TableColumn): void {
    const target = event.currentTarget
    if (!(target instanceof HTMLElement) || event.button !== 0)
      return
    const cell = target.closest('th')
    const state = cell == null ? null : buildResizeState(cell, column)
    if (state == null || cell == null)
      return
    event.preventDefault()
    const pointerId = event.pointerId
    const startX = event.clientX
    const table = cell.closest('table')
    const previousUserSelect = table?.style.userSelect ?? ''
    if (table != null)
      table.style.userSelect = 'none'
    target.setAttribute('data-resizing', 'true')
    target.setPointerCapture(pointerId)
    const held = state.snapshots.flatMap((snapshot) => {
      const element = state.elements.get(snapshot.key)
      return element == null ? [] : [holdCell(element)]
    })

    const listeners = new AbortController()
    const move = (moveEvent: PointerEvent): void => {
      if (moveEvent.pointerId !== pointerId)
        return
      holdResize(resizeColumnWidths(state, (moveEvent.clientX - startX) * state.direction), held)
    }
    const finish = (): void => {
      listeners.abort()
      target.removeAttribute('data-resizing')
      if (target.hasPointerCapture(pointerId))
        target.releasePointerCapture(pointerId)
      if (table != null)
        table.style.userSelect = previousUserSelect
    }
    const stop = (upEvent: PointerEvent): void => {
      if (upEvent.pointerId !== pointerId)
        return
      finish()
      const widths = resizeColumnWidths(state, (upEvent.clientX - startX) * state.direction)
      holdResize(widths, held)
      for (const cell of held)
        releaseCell(cell)
      reportResize(state, widths)
    }
    const cancel = (cancelEvent: PointerEvent): void => {
      if (cancelEvent.pointerId !== pointerId)
        return
      finish()
      // 清空尺寸会连带丢掉 Table 写进的声明宽度和最小宽度，所以每个格子还回拖动前的尺寸。
      for (const cell of held)
        restoreCell(cell)
    }
    const listenerOptions = { signal: listeners.signal }
    target.addEventListener('pointermove', move, listenerOptions)
    target.addEventListener('pointerup', stop, listenerOptions)
    target.addEventListener('pointercancel', cancel, listenerOptions)
  }

  function onResizeKeydown(event: KeyboardEvent, column: TableColumn): void {
    const handle = event.currentTarget
    if (!(handle instanceof HTMLElement))
      return
    const cell = handle.closest('th')
    const state = cell == null ? null : buildResizeState(cell, column)
    if (state == null)
      return
    const self = state.snapshots[state.resizeIndex]
    if (self == null)
      return
    const step = columnResizeStep(event.shiftKey)
    let delta: number | null = null
    switch (event.key) {
      case 'ArrowRight':
        delta = step * state.direction
        break
      case 'ArrowLeft':
        delta = -step * state.direction
        break
      case 'Home':
        delta = self.minWidth - self.initialWidth
        break
      case 'End':
        if (Number.isFinite(self.maxWidth))
          delta = self.maxWidth - self.initialWidth
        break
    }
    if (delta == null)
      return
    event.preventDefault()
    commitResize(state, delta)
  }

  return { startResize, onResizeKeydown, resizeLabel }
}
