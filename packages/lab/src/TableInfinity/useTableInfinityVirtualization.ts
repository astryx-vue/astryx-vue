/**
 * @file useTableInfinityVirtualization.ts
 * @input 按下标取的行和列，定长或逐项的尺寸
 * @output 有界的数据和一个普通的 Table 插件，两条逻辑滚动轴
 * @position lab 里实验性的表格窗口化；正式的 Table 不变
 */
import type { TableColumn, TablePlugin, TableTextOverflow } from '@astryx-vue/core'
import type { ComputedRef, MaybeRefOrGetter, VNodeChild } from 'vue'
import type { ItemSize } from './infinityAxes'
import type { TableInfinityMeasuredRows } from './useTableInfinityMeasuredRows'
import type { Axes, Axis, Ranges } from './useTableInfinityScroll'
import { pixel } from '@astryx-vue/core'
import { PanGestureRecognizer, useGestureRecognizer } from '@astryx-vue/core/internal/touch'
import { computed, h, onBeforeUnmount, onMounted, shallowRef, toValue, useId, watch } from 'vue'
import {
  buildAxis,
  createHeldSize,
  DEFAULT_MINIMUM_COLUMN_WIDTH,
  DEFAULT_MINIMUM_ROW_HEIGHT,
  thumbSize,
  validateAxis,
  validateHeaderHeight,
} from './infinityAxes'
import InfinityScrollbar from './InfinityScrollbar.vue'
import {
  endPosition,
  fitMinimums,
  itemDistance,
  itemSize,
  jumpToItem,
  logicalPosition,
  scrollFraction,
  stepPosition,
} from './scrollWindow'
import { useTableInfinityScroll } from './useTableInfinityScroll'
import '../../styles/table-infinity.css'

export type { ItemSize as TableInfinityItemSize } from './infinityAxes'

export interface TableInfinityOptions<T extends Record<string, unknown>> {
  rowCount: number
  columnCount: number
  rowHeight: ItemSize
  columnWidth: ItemSize
  /** `rowHeight` 函数给一行的最小高度。很大的视口会把它抬高，让挂载的格子不超出预算。 */
  minimumRowHeight?: number
  /** `columnWidth` 函数给一列的最小宽度。很大的视口会把它抬高，让挂载的格子不超出预算。 */
  minimumColumnWidth?: number
  /** 下标背后的数据变了就换一个值。 */
  dataGeneration?: string | number
  /** 同样的数据下尺寸函数给出别的尺寸时换一个值。 */
  sizeGeneration?: string | number
  /**
   * 行取某一列那一格的高度：传 `useTableInfinityMeasuredRows` 返回值的 `.value`。
   * 一行量到之前按 `rowHeight` 估计。
   */
  measuredRows?: TableInfinityMeasuredRows
  viewportWidth: number
  /** 只算表体的视口，表头在它上面。 */
  viewportHeight: number
  headerHeight: number
  direction?: 'ltr' | 'rtl'
  viewportLabel: string
  rowScrollbarLabel: string
  columnScrollbarLabel: string
  getRow: (index: number) => T
  getColumn: (index: number) => TableColumn<T>
}

/** 展开到 Table 上的属性。 */
export interface TableInfinityTableProps<T extends Record<string, unknown>> {
  data: T[]
  columns: TableColumn<T>[]
  rowCount: number
  rowIndexStart: number
  plugins: Record<string, TablePlugin<T>>
  textOverflow: TableTextOverflow
  dividers: 'none'
}

export interface UseTableInfinityVirtualizationResult<T extends Record<string, unknown>> {
  /** 用 `v-bind` 展开到 Table 上。 */
  tableProps: ComputedRef<TableInfinityTableProps<T>>
  /** 让指定的行和列（都从 0 计）对齐视口起点，到表格边界为止。 */
  scrollToCell: (rowIndex: number, columnIndex: number) => void
}

/**
 * lab 原型：只读表格，行高、列宽可以定长，也可以逐项不同，两个方向都能滚到浏览器布局上限之外。
 *
 * @example
 * ```ts
 * const infinity = useTableInfinityVirtualization<Row>(() => ({
 *   rowCount: 1_000_000_000, columnCount: 1_000_000, rowHeight: 32, columnWidth: 112,
 *   viewportWidth: 448, viewportHeight: 320, headerHeight: 36,
 *   viewportLabel: 'Archive viewport', rowScrollbarLabel: 'Scroll rows', columnScrollbarLabel: 'Scroll columns',
 *   getRow, getColumn,
 * }))
 * // <Table v-bind="infinity.tableProps.value" id-key="id" label="Archive" />
 * ```
 */
export function useTableInfinityVirtualization<T extends Record<string, unknown>>(
  options: MaybeRefOrGetter<TableInfinityOptions<T>>,
): UseTableInfinityVirtualizationResult<T> {
  const current = computed(() => toValue(options))
  const rowCount = computed(() => current.value.rowCount)
  const columnCount = computed(() => current.value.columnCount)
  const viewportWidth = computed(() => current.value.viewportWidth)
  const viewportHeight = computed(() => current.value.viewportHeight)
  const headerHeight = computed(() => current.value.headerHeight)
  const minimumRowHeight = computed(() => current.value.minimumRowHeight ?? DEFAULT_MINIMUM_ROW_HEIGHT)
  const minimumColumnWidth = computed(() => current.value.minimumColumnWidth ?? DEFAULT_MINIMUM_COLUMN_WIDTH)
  const dataGeneration = computed(() => current.value.dataGeneration)
  const sizeGeneration = computed(() => current.value.sizeGeneration)
  const measuredRows = computed(() => current.value.measuredRows)
  const direction = computed(() => current.value.direction)

  const holdRow = createHeldSize()
  const holdColumn = createHeldSize()
  const heldRowSize = computed(() => holdRow(current.value.rowHeight, [dataGeneration.value, sizeGeneration.value]))
  const columnSize = computed(() => holdColumn(current.value.columnWidth, [dataGeneration.value, sizeGeneration.value]))
  const rowSize = computed(() => measuredRows.value?.rowSize(heldRowSize.value, dataGeneration.value) ?? heldRowSize.value)

  // 代次变了，即使尺寸函数还是同一个，也重建两条轴。
  const axes = computed<Axes<ReturnType<typeof buildAxis>>>(() => {
    void sizeGeneration.value
    const rowHeight = heldRowSize.value
    const columnWidth = columnSize.value
    const measured = measuredRows.value
    // 尺寸函数没有固定尺寸可查，它的最小值在下面查。
    validateAxis({ itemCount: rowCount.value, itemHeight: typeof rowHeight === 'number' ? rowHeight : 1, viewportHeight: viewportHeight.value })
    validateAxis({ itemCount: columnCount.value, itemHeight: typeof columnWidth === 'number' ? columnWidth : 1, viewportHeight: viewportWidth.value })
    const size = rowSize.value
    const [rowMinimum, columnMinimum] = fitMinimums(
      { count: rowCount.value, viewport: viewportHeight.value, minimum: typeof size === 'number' ? size : minimumRowHeight.value, isVariable: typeof size !== 'number' },
      { count: columnCount.value, viewport: viewportWidth.value, minimum: typeof columnWidth === 'number' ? columnWidth : minimumColumnWidth.value, isVariable: typeof columnWidth !== 'number' },
      // 被量那一列的副本在每一行里多占一格。
      measured ? 1 : 0,
    )
    return {
      row: buildAxis(rowCount.value, size, rowMinimum, viewportHeight.value),
      column: buildAxis(columnCount.value, columnWidth, columnMinimum, viewportWidth.value),
    }
  })
  validateHeaderHeight(headerHeight.value)
  watch(headerHeight, validateHeaderHeight)

  const id = useId()
  let frameElement: HTMLElement | null = null
  const thumbs: Axes<HTMLElement | null> = { row: null, column: null }
  const tableElement = (): HTMLTableElement | null => frameElement?.querySelector('table') ?? null
  // 量行高改了行轴的总长但不重建轴，靠它重新渲染滚动条。
  const scrollbarTick = shallowRef(0)
  const thumbSizes = computed<Axes<number>>(() => {
    void scrollbarTick.value
    const row = axes.value.row
    return { row: thumbSize(measuredRows.value?.thumbAxis(row) ?? row), column: thumbSize(axes.value.column) }
  })

  function paint(position: Axes<ReturnType<typeof jumpToItem>>, range: Ranges, sign: number): void {
    const table = tableElement()
    const body = table?.tBodies[0]
    if (table == null || body == null)
      return
    measuredRows.value?.paint(range)
    const geometry = axes.value
    const dx = itemDistance(geometry.column, range.column.start, position.column.index) + position.column.offset
    const dy = itemDistance(geometry.row, range.row.start, position.row.index) + position.row.offset
    table.style.translate = `${-sign * dx}px 0px`
    body.style.translate = `0px ${-dy}px`
    for (const axis of ['row', 'column'] as const) {
      const thumb = thumbs[axis]
      if (thumb == null)
        continue
      const axisGeometry = geometry[axis]
      const offset = scrollFraction(axisGeometry, position[axis]) * (axisGeometry.viewportHeight - thumbSizes.value[axis])
      thumb.style.setProperty('--infinity-thumb-offset', `${axis === 'column' ? sign * offset : offset}px`)
      const value = String(logicalPosition(axisGeometry, position[axis]))
      if (thumb.getAttribute('aria-valuenow') !== value)
        thumb.setAttribute('aria-valuenow', value)
      // 量行高不经渲染就挪动了终点。
      const maximum = String(logicalPosition(axisGeometry, endPosition(axisGeometry)))
      if (thumb.getAttribute('aria-valuemax') !== maximum)
        thumb.setAttribute('aria-valuemax', maximum)
    }
  }

  const scroll = useTableInfinityScroll(axes, () => direction.value, paint)
  const { range } = scroll
  const viewportRef = shallowRef<HTMLElement | null>(null)
  // 共享平移手势识别器设置视口 touch-action，并在指针移出视口后继续跟踪。
  useGestureRecognizer(
    viewportRef,
    () => new PanGestureRecognizer({
      name: 'table-infinity-pan',
      allowedPointerTypes: ['touch', 'pen'],
    }),
    (pan) => {
      if (pan.state !== 'began' && pan.state !== 'changed')
        return
      const { x, y } = pan.translation()
      pan.setTranslation({ x: 0, y: 0 })
      // 内容跟随手指移动，向下拖显示更早的行。
      scroll.panBy(-x, -y)
    },
  )

  // 每次渲染之后、浏览器绘制之前，把表格、行轴和滚动位置交给量行高。
  function updateMeasuredRows(): void {
    measuredRows.value?.update({
      table: tableElement,
      rowAxis: axes.value.row,
      generation: dataGeneration.value,
      isRowAtEnd: scroll.isRowAtEnd,
      refreshRows: scroll.refreshRows,
      refreshScrollbars: () => {
        scrollbarTick.value++
      },
    })
  }
  onMounted(updateMeasuredRows)
  watch([range, axes, measuredRows, dataGeneration], updateMeasuredRows, { flush: 'post' })
  // 量行高换了或去掉时停止量高，并去掉写给各行的高度。
  watch(measuredRows, (_next, previous) => previous?.detach(), { flush: 'sync' })
  onBeforeUnmount(() => measuredRows.value?.detach())

  // 新的数据代次即使 getRow 没换，也重新读行。
  const data = computed(() => {
    void dataGeneration.value
    const { getRow } = current.value
    const rows = range.value.row
    return Array.from({ length: rows.end - rows.start }, (_, offset) => getRow(rows.start + offset))
  })
  const columns = computed(() => {
    const { getColumn } = current.value
    const window = range.value.column
    const columnAxis = axes.value.column
    const mounted = Array.from({ length: window.end - window.start }, (_, offset) => ({
      ...getColumn(window.start + offset),
      width: pixel(itemSize(columnAxis, window.start + offset)),
    }))
    return measuredRows.value?.withCopy(mounted, getColumn, columnAxis) ?? mounted
  })

  function renderScrollbar(axis: Axis): VNodeChild {
    const geometry = axes.value[axis]
    const end = endPosition(geometry)
    if (end.index === 0 && end.offset === 0)
      return h('div', { 'key': axis, 'aria-hidden': 'true' })
    const isVertical = axis === 'row'
    const labels = current.value
    return h(InfinityScrollbar, {
      key: axis,
      orientation: isVertical ? 'vertical' : 'horizontal',
      readInlineSign: scroll.readInlineSign,
      geometry,
      controls: id,
      label: isVertical ? labels.rowScrollbarLabel : labels.columnScrollbarLabel,
      thumbHeight: thumbSizes.value[axis],
      thumbRef: (element: HTMLElement | null) => {
        thumbs[axis] = element
      },
      navigate: next => scroll.navigateAxis(axis, next),
      move: delta => scroll.moveAxis(axis, delta),
      onDragStart: () => scroll.startDrag(axis),
      onDrag: next => scroll.dragAxis(axis, next),
      onDragEnd: () => scroll.endDrag(axis),
      step: forward => scroll.navigateAxis(axis, stepPosition(axes.value[axis], scroll.readPosition(axis), forward)),
      readFraction: () => scrollFraction(axes.value[axis], scroll.readPosition(axis)),
    })
  }

  function bindFrame(element: unknown): void {
    frameElement = element instanceof HTMLElement ? element : null
    scroll.attach(frameElement)
  }

  const plugin = computed<TablePlugin<T>>(() => {
    const window = range.value
    const geometry = axes.value
    const header = headerHeight.value
    const tableWidth = `${itemDistance(geometry.column, window.column.start, window.column.end)}px`
    const base: TablePlugin<T> = {
      rowModel: 'flat',
      bindScrollRoot: (element) => {
        viewportRef.value = element
      },
      cellPatch: () => ({ class: 'astryx-table-infinity__cell' }),
      unstable_externalWindow: () => ({
        // 被量那一列的副本排在窗口各列之后，不算一列。
        ariaColIndex: position => (position < window.column.end - window.column.start ? window.column.start + position + 1 : undefined),
        table: {
          attrs: { 'aria-colcount': columnCount.value },
          style: { inlineSize: tableWidth, minWidth: tableWidth },
        },
        headerRow: {
          attrs: { 'aria-rowindex': 1, 'class': 'astryx-table-infinity__header' },
          style: { blockSize: `${header}px` },
        },
        // 行高放在自定义属性里，由样式表取用；量行高直接写的 block-size 盖过它，去掉后又回到它。
        rowStyle: index => ({ '--astryx-table-infinity-row-height': `${itemSize(geometry.row, window.row.start + index)}px` }),
        viewport: {
          attrs: { 'id': id, 'role': 'group', 'aria-label': current.value.viewportLabel },
          style: { blockSize: `${viewportHeight.value + header}px` },
        },
        frame: viewport => h('div', {
          ref: bindFrame,
          dir: direction.value,
          class: 'astryx-table-infinity',
          style: { '--astryx-table-infinity-width': `${viewportWidth.value}px` },
        }, [viewport(), renderScrollbar('row'), renderScrollbar('column')]),
      }),
    }
    return measuredRows.value?.extend(base, window.column.start, window.row.start, geometry.column) ?? base
  })

  const tableProps = computed<TableInfinityTableProps<T>>(() => ({
    data: data.value,
    columns: columns.value,
    rowCount: rowCount.value + 1,
    rowIndexStart: range.value.row.start + 2,
    plugins: { infinity: plugin.value },
    // 被量的格子换行，量行高时别的格子各自截断。
    textOverflow: measuredRows.value ? 'wrap' : 'truncate',
    dividers: 'none',
  }))

  return {
    tableProps,
    scrollToCell(rowIndex, columnIndex) {
      if (Number.isSafeInteger(rowIndex) && Number.isSafeInteger(columnIndex)) {
        scroll.navigate({
          row: jumpToItem(axes.value.row, rowIndex),
          column: jumpToItem(axes.value.column, columnIndex),
        })
      }
    },
  }
}
