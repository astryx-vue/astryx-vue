import type { MaybeRefOrGetter } from 'vue'
import type { TableCellPatch, TableColumn, TablePlugin } from '../types.js'
import { onScopeDispose, toValue } from 'vue'
import { pixel, resolveColumnFloorWidths } from '../columnUtils.js'

export const SELECT_COLUMN_KEY = '__select'
/** 原版 useTableSelection 的选择列宽是 36px。 */
export const SELECT_COLUMN_WIDTH = 36

export interface UseTableStickyColumnsConfig {
  startKeys?: readonly string[]
  endKeys?: readonly string[]
}

export interface StickySide {
  edge: 'start' | 'end'
  offset: number
}

export function stickyOffsets<T extends Record<string, unknown>>(
  columns: readonly TableColumn<T>[],
  keys: readonly string[],
  edge: 'start' | 'end',
): Map<string, number> | null {
  if (columns.length === 0 || keys.length === 0)
    return null
  const widths = resolveColumnFloorWidths(columns)
  const offsets = new Map<string, number>()
  if (edge === 'start') {
    let last = -1
    columns.forEach((column, index) => {
      if (keys.includes(column.key))
        last = index
    })
    if (last === -1)
      return null
    let cumulative = 0
    for (let index = 0; index <= last; index += 1) {
      const column = columns[index]
      if (column == null)
        continue
      offsets.set(column.key, cumulative)
      cumulative += widths.get(column.key) ?? 0
    }
    return offsets
  }
  let first = -1
  for (let index = 0; index < columns.length; index += 1) {
    const column = columns[index]
    if (column != null && keys.includes(column.key)) {
      first = index
      break
    }
  }
  if (first === -1)
    return null
  let cumulative = 0
  for (let index = columns.length - 1; index >= first; index -= 1) {
    const column = columns[index]
    if (column == null)
      continue
    offsets.set(column.key, cumulative)
    cumulative += widths.get(column.key) ?? 0
  }
  return offsets
}

export function resolveStickySide<T extends Record<string, unknown>>(
  columns: readonly TableColumn<T>[],
  columnKey: string,
  startKeys: readonly string[],
  endKeys: readonly string[],
): StickySide | null {
  const start = stickyOffsets(columns, startKeys, 'start')
  if (start?.has(columnKey))
    return { edge: 'start', offset: start.get(columnKey) ?? 0 }
  const end = stickyOffsets(columns, endKeys, 'end')
  if (end?.has(columnKey))
    return { edge: 'end', offset: end.get(columnKey) ?? 0 }
  return null
}

interface PinnedOffsets {
  start: Map<string, number> | null
  end: Map<string, number> | null
}

/**
 * 按列数组读固定列偏移的读取器。偏移只取决于列和固定的 key，一次渲染里每个格子读同一份结果，
 * 列数组或固定的 key 变了才重算。
 */
function createPinnedOffsetsReader<T extends Record<string, unknown>>(): (
  columns: readonly TableColumn<T>[],
  startKeys: readonly string[],
  endKeys: readonly string[],
) => PinnedOffsets {
  let lastColumns: readonly TableColumn<T>[] | undefined
  let lastStart: readonly string[] = []
  let lastEnd: readonly string[] = []
  let last: PinnedOffsets | undefined
  return (columns, startKeys, endKeys) => {
    if (
      last === undefined
      || columns !== lastColumns
      || !sameKeys(startKeys, lastStart)
      || !sameKeys(endKeys, lastEnd)
    ) {
      lastColumns = columns
      lastStart = [...startKeys]
      lastEnd = [...endKeys]
      last = {
        start: stickyOffsets(columns, startKeys, 'start'),
        end: stickyOffsets(columns, endKeys, 'end'),
      }
    }
    return last
  }
}

function sameKeys(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((key, index) => key === b[index])
}

function sideFromOffsets(offsets: PinnedOffsets, columnKey: string): StickySide | null {
  if (offsets.start?.has(columnKey))
    return { edge: 'start', offset: offsets.start.get(columnKey) ?? 0 }
  if (offsets.end?.has(columnKey))
    return { edge: 'end', offset: offsets.end.get(columnKey) ?? 0 }
  return null
}

function patchFor(side: StickySide, kind: 'header' | 'body'): TableCellPatch {
  const style = side.edge === 'start'
    ? { position: 'sticky' as const, insetInlineStart: `${side.offset}px`, zIndex: kind === 'header' ? 3 : 1 }
    : { position: 'sticky' as const, insetInlineEnd: `${side.offset}px`, zIndex: kind === 'header' ? 3 : 1 }
  return {
    class: `astryx-table__sticky astryx-table__sticky--${side.edge}`,
    style,
  }
}

const SHADOW_START = '--table-sticky-shadow-start'
const SHADOW_END = '--table-sticky-shadow-end'

/** 只在值变了时写边缘阴影变量，免得滚动容器里所有子元素的样式失效重算。 */
function writeShadow(element: HTMLElement, name: string, isShown: boolean): void {
  const value = isShown ? '1' : '0'
  if (element.style.getPropertyValue(name) !== value)
    element.style.setProperty(name, value)
}

export function useTableStickyColumns<T extends Record<string, unknown>>(
  config: MaybeRefOrGetter<UseTableStickyColumnsConfig>,
): TablePlugin<T> {
  let detach: (() => void) | null = null
  const readOffsets = createPinnedOffsetsReader<T>()

  function bindScrollRoot(element: HTMLElement | null): void {
    detach?.()
    detach = null
    if (element == null)
      return
    // 上一次量到的可滚距离和滚动位置。阴影只按它们写，写阴影本身不读布局。
    let maxScroll: number | null = null
    let position = 0
    const writeShadows = (): void => {
      if (maxScroll == null)
        return
      const current = toValue(config)
      const hasOverflow = maxScroll > 1
      if ((current.startKeys?.length ?? 0) > 0)
        writeShadow(element, SHADOW_START, hasOverflow && position > 1)
      if ((current.endKeys?.length ?? 0) > 0)
        writeShadow(element, SHADOW_END, hasOverflow && position < maxScroll - 1)
    }
    const update = (): void => {
      maxScroll = element.scrollWidth - element.clientWidth
      position = Math.abs(element.scrollLeft)
      writeShadows()
    }
    // 固定列所在的一侧用阴影提示藏着的列，那一侧不再淡出。
    const fadeOff = (): void => {
      const current = toValue(config)
      element.style.setProperty('--_table-fade-start', (current.startKeys?.length ?? 0) > 0 ? '0px' : '')
      element.style.setProperty('--_table-fade-end', (current.endKeys?.length ?? 0) > 0 ? '0px' : '')
    }
    fadeOff()
    element.addEventListener('scroll', update, { passive: true })
    // 表格也要观察：加列、拉宽列会改变可滚距离，滚动容器自己的尺寸却不变。
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(element)
    const table = element.querySelector('table')
    if (table != null)
      observer?.observe(table)
    // 挂上滚动容器发生在 Vue 的更新过程里，这时读尺寸会强制排版。ResizeObserver 的第一次通知
    // 在排版之后、绘制之前送到，由它来量；没有 ResizeObserver 时才在这里量。
    if (observer == null)
      update()
    detach = () => {
      element.removeEventListener('scroll', update)
      observer?.disconnect()
      element.style.removeProperty('--_table-fade-start')
      element.style.removeProperty('--_table-fade-end')
    }
  }

  onScopeDispose(() => {
    detach?.()
    detach = null
  })

  return {
    // 只改格子的定位，不改行结构。
    rowModel: 'flat',
    pinnedColumns() {
      const current = toValue(config)
      return { startKeys: current.startKeys ?? [], endKeys: current.endKeys ?? [] }
    },
    bindScrollRoot,
    cellPatch({ column, columns, kind }) {
      const current = toValue(config)
      const start = current.startKeys ?? []
      const end = current.endKeys ?? []
      if (start.length === 0 && end.length === 0)
        return null
      const side = sideFromOffsets(readOffsets(columns, start, end), column.key)
      return side == null ? null : patchFor(side, kind)
    },
  }
}

export function selectColumn<T extends Record<string, unknown>>(): TableColumn<T> {
  return { key: SELECT_COLUMN_KEY, width: pixel(SELECT_COLUMN_WIDTH), headerHidden: true, resizable: false }
}
