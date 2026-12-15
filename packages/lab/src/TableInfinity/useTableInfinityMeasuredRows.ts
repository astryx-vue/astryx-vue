/**
 * @file useTableInfinityMeasuredRows.ts
 * @input 决定每一行高度的那一列
 * @output 交给 useTableInfinityVirtualization 的 measuredRows
 * @position lab TableInfinity 的按需量行高：只有引入这个组合式函数的页面才带上量高的代码
 */

import type { TableCellPatch, TableColumn, TablePlugin } from '@astryx-vue/core'
import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import type { ScrollGeometry } from './scrollWindow'
import { pixel } from '@astryx-vue/core'
import { observeResize } from '@astryx-vue/core/internal/touch'
import { computed, nextTick, toValue } from 'vue'
import { RowMeasurements } from './rowMeasurements'
import { endPosition, itemSize, typicalSize } from './scrollWindow'

const COPY_KEY = 'astryx-infinity-measured-copy'
/** 数据行上记录量高键的私有属性，只有这个文件写它、读它。 */
const KEY_ATTRIBUTE = 'data-astryx-infinity-key'

/** TableInfinity 每次更新后交给量行高的东西。 */
export interface MeasuredRowsHost {
  table: () => HTMLTableElement | null
  rowAxis: ScrollGeometry
  generation: unknown
  isRowAtEnd: () => boolean
  refreshRows: (wasAtEnd: boolean) => void
  /** 重新渲染，让行滚动条出现、消失或改大小。 */
  refreshScrollbars: () => void
}

/** 行轴，典型行高按目前量到的高度重新取样。 */
function measuredAxis(axis: ScrollGeometry): ScrollGeometry {
  return axis.itemSizes
    ? { ...axis, itemHeight: typicalSize(axis.itemCount, axis.itemSizes.getSize, axis.itemSizes.minimum) }
    : axis
}

// 行轴滚不滚得动，以及行滑块用的整像素典型行高。
function scrollbarState(axis: ScrollGeometry): string {
  const end = endPosition(axis)
  return `${end.index > 0 || end.offset > 0}|${Math.round(measuredAxis(axis).itemHeight)}`
}

/** 被量那一列的副本：排在窗口里各列后面。 */
function copyOf(row: HTMLTableRowElement): Element | null {
  const copy = row.lastElementChild
  return copy?.getAttribute('aria-hidden') === 'true' ? copy : null
}

function rowIndexOf(row: Element): number {
  return Number(row.getAttribute('aria-rowindex')) - 2
}

function bodyRows(host: MeasuredRowsHost | null): Iterable<HTMLTableRowElement> {
  return host?.table()?.tBodies[0]?.querySelectorAll<HTMLTableRowElement>(':scope > tr') ?? []
}

/**
 * 一张 TableInfinity 的量行高。每一行挂载时带一份被量那一格的隐藏、惰性、脱离文档流的副本，
 * 副本上的 ResizeObserver 给出这一行的高度。
 */
export class TableInfinityMeasuredRows {
  readonly columnIndex: number
  private readonly measurements = new RowMeasurements()
  private host: MeasuredRowsHost | null = null
  private source: string | null = null
  // 已提交的数据代次，用 Object.is 区分。
  private generation: unknown = {}
  private generationCount = 0
  private scrollbar = ''
  private rowAxis: ScrollGeometry | null = null
  private writtenFor: object | null = null
  private readonly observed = new Map<Element, { key: string, index: number, source: string | null, stop: () => void }>()
  private batch: { wasAtEnd: boolean, changed: boolean } | null = null
  // 在一次通知里观察副本会报 ResizeObserver 循环。
  private isApplying = false
  private readonly deferred = new Map<Element, string>()
  private deferredFrame: number | null = null

  constructor(columnIndex: number) {
    this.columnIndex = columnIndex
  }

  /** 行高：量到的高度，没量到时用估计值。 */
  rowSize(estimate: number | ((index: number) => number), generation: unknown): (index: number) => number {
    // 还没提交的代次不读旧代次的测量。
    return index => (Object.is(generation, this.generation) && this.source != null
      ? this.measurements.heightAt(this.source, index)
      : undefined) ?? (typeof estimate === 'number' ? estimate : estimate(index))
  }

  /** 行滑块按它定大小的行轴。 */
  thumbAxis(axis: ScrollGeometry): ScrollGeometry {
    return measuredAxis(axis)
  }

  /** 窗口里的各列，后面再加被量那一列的副本。 */
  withCopy<T extends Record<string, unknown>>(
    columns: TableColumn<T>[],
    getColumn: (index: number) => TableColumn<T>,
    columnAxis: ScrollGeometry,
  ): TableColumn<T>[] {
    if (this.columnIndex >= columnAxis.itemCount) {
      throw new RangeError(
        `Table Infinity measured rows need a column index below columnCount (${columnAxis.itemCount}), got ${this.columnIndex}.`,
      )
    }
    return [
      ...columns,
      { ...getColumn(this.columnIndex), key: COPY_KEY, width: pixel(itemSize(columnAxis, this.columnIndex)) },
    ]
  }

  /** 加上隐藏副本、截断别的格子、给数据行记下量高键的插件。 */
  extend<T extends Record<string, unknown>>(
    plugin: TablePlugin<T>,
    columnStart: number,
    rowStart: number,
    columnAxis: ScrollGeometry,
  ): TablePlugin<T> {
    const width = `${itemSize(columnAxis, this.columnIndex)}px`
    const { cellPatch, rowPatch } = plugin
    return {
      ...plugin,
      cellPatch: (input) => {
        const base: TableCellPatch = cellPatch?.(input) ?? {}
        if (input.column.key === COPY_KEY) {
          return {
            ...base,
            style: { ...base.style, inlineSize: width },
            attrs: { ...base.attrs, 'aria-hidden': 'true', 'inert': '', 'data-infinity-copy': '' },
          }
        }
        // 只有被量那一列换行，所以只有它决定行高。
        const isMeasured = input.kind === 'body' && columnStart + input.columns.indexOf(input.column) === this.columnIndex
        return isMeasured ? base : { ...base, attrs: { ...base.attrs, 'data-infinity-truncate': '' } }
      },
      rowPatch: (row, index, columnCount, context) => {
        const next = rowPatch?.(row, index, columnCount, context) ?? null
        return { ...next, attrs: { ...next?.attrs, [KEY_ATTRIBUTE]: `i:${rowStart + index}` } }
      },
    }
  }

  /** 每次更新后拿最新的宿主。 */
  update(host: MeasuredRowsHost): void {
    const isAttaching = this.host == null
    const isNewSource = !Object.is(host.generation, this.generation)
    if (isNewSource) {
      this.generation = host.generation
      this.generationCount++
    }
    this.host = host
    this.source = `${this.generationCount}|${this.columnIndex}`
    this.scrollbar = scrollbarState(host.rowAxis)
    // 新挂上的行要观察，卸下的行停止观察；换了来源时每份副本按新来源再报一次。
    this.observeMounted()
    if (isAttaching || isNewSource || host.rowAxis !== this.rowAxis) {
      this.rowAxis = host.rowAxis
      this.writeRowHeights()
    }
  }

  /** 停止量高，去掉写给各行的高度。 */
  detach(): void {
    for (const { stop } of this.observed.values())
      stop()
    this.observed.clear()
    this.deferred.clear()
    if (this.deferredFrame != null) {
      cancelAnimationFrame(this.deferredFrame)
      this.deferredFrame = null
    }
    this.writeRowHeights(true)
    // 来源留着，量高的行回来时重新读到它们的高度。
    this.host = null
    this.rowAxis = null
    this.writtenFor = null
  }

  /** 每次平移时调用：换了行的窗口要写行高。 */
  paint(range: object): void {
    if (this.writtenFor !== range) {
      this.writtenFor = range
      this.writeRowHeights()
    }
  }

  private observeMounted(): void {
    for (const [copy, { stop }] of this.observed) {
      if (!copy.isConnected) {
        stop()
        this.observed.delete(copy)
        this.deferred.delete(copy)
      }
    }
    for (const row of bodyRows(this.host)) {
      const copy = copyOf(row)
      const key = row.getAttribute(KEY_ATTRIBUTE)
      if (copy != null && key != null)
        this.observe(copy, key)
    }
  }

  // 没有行键的行在窗口移动时会改显示别的下标，这样的行要重新量。
  private observe(copy: Element, key: string): void {
    const row = copy.closest('tr')
    const index = row == null ? -1 : rowIndexOf(row)
    const observed = this.observed.get(copy)
    if (observed?.key === key && observed.index === index && observed.source === this.source)
      return
    if (this.isApplying) {
      this.deferred.set(copy, key)
      this.deferredFrame ??= requestAnimationFrame(() => {
        this.deferredFrame = null
        const copies = [...this.deferred]
        this.deferred.clear()
        for (const [deferred, deferredKey] of copies) {
          if (deferred.isConnected)
            this.observe(deferred, deferredKey)
        }
      })
      return
    }
    observed?.stop()
    this.observed.set(copy, { key, index, source: this.source, stop: observeResize(copy, this.onResize) })
  }

  private readonly onResize = (entry: ResizeObserverEntry): void => {
    // 登记时的那一次回调不带尺寸，观察者自己的通知才带。量到低于最小行高的副本按最小行高算。
    const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect?.height
    const row = entry.target.isConnected ? entry.target.closest('tr') : null
    const host = this.host
    const source = this.source
    if (height == null || !Number.isFinite(height) || row == null || host == null || source == null)
      return
    const index = rowIndexOf(row)
    if (this.batch == null) {
      this.batch = { wasAtEnd: host.isRowAtEnd(), changed: false }
      // 同一次通知的各条一起到，这里在它们之后、绘制之前跑一次。
      queueMicrotask(() => this.apply())
    }
    if (this.measurements.set(source, index, row.getAttribute(KEY_ATTRIBUTE) ?? `i:${index}`, height))
      this.batch.changed = true
  }

  private apply(): void {
    const batch = this.batch
    this.batch = null
    const host = this.host
    if (batch == null || host == null || this.source == null)
      return
    this.isApplying = true
    try {
      if (batch.changed) {
        host.refreshRows(batch.wasAtEnd)
        // 行滚动条随量出的总长出现、消失或改大小。
        const scrollbar = scrollbarState(host.rowAxis)
        if (scrollbar !== this.scrollbar) {
          this.scrollbar = scrollbar
          host.refreshScrollbars()
        }
        const mounted = new Set<string>()
        for (const { key } of this.observed.values())
          mounted.add(key)
        this.measurements.trim(this.source, mounted)
      }
      // 高度没变，也要纠正改显示了别的行的行元素。
      this.writeRowHeights()
    }
    finally {
      // 提交的窗口在这次通知之后的微任务里渲染、平移；那之前新挂上的副本都推到下一帧再观察。
      void nextTick(() => {
        this.isApplying = false
      })
    }
  }

  // 行按渲染时已知的高度渲染（样式表读自定义属性）。之后量到的高度、窗口移动后改显示别的行的
  // 行元素，都直接写 block-size 盖过它：Vue 不会重写一个渲染过、值没变的样式。
  private writeRowHeights(isClearing = false): void {
    const host = this.host
    if (host == null)
      return
    for (const row of bodyRows(host)) {
      const height = isClearing ? '' : `${itemSize(host.rowAxis, rowIndexOf(row))}px`
      if (row.style.blockSize !== height)
        row.style.blockSize = height
    }
    if (!isClearing)
      this.observeMounted()
  }
}

export interface UseTableInfinityMeasuredRowsOptions {
  /** 决定行高的那一列，从 0 计，要小于传给 useTableInfinityVirtualization 的 columnCount。 */
  columnIndex: number
}

/**
 * 每一行取它在第 `columnIndex` 列那一格渲染出来的高度。把返回值的 `.value` 作为
 * `measuredRows` 传给 `useTableInfinityVirtualization`。
 */
export function useTableInfinityMeasuredRows(
  options: MaybeRefOrGetter<UseTableInfinityMeasuredRowsOptions>,
): ComputedRef<TableInfinityMeasuredRows> {
  const columnIndex = computed(() => toValue(options).columnIndex)
  return computed(() => {
    const index = columnIndex.value
    if (!(Number.isInteger(index) && index >= 0))
      throw new RangeError(`Table Infinity measured rows need a whole column index of 0 or more, got ${index}.`)
    return new TableInfinityMeasuredRows(index)
  })
}
