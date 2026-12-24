/**
 * @file useTableInfinityScroll.ts
 * @input 行、列两条有界的轴，以及滚轮的物理位移
 * @output 一份已提交的挂载窗口和两条轴的逻辑位置
 * @position lab TableInfinity 的逐帧控制器
 */
import type { ComputedRef, ShallowRef } from 'vue'
import type { ItemRange, ScrollGeometry, ScrollPosition } from './scrollWindow'
import { isRtlElement } from '@astryx-vue/core/internal/touch'
import { computed, nextTick, onScopeDispose, shallowRef, watch } from 'vue'
import {
  anchorPosition,
  coversViewport,
  INITIAL_POSITION,
  isAtEnd,
  movePosition,
  overlaps,
  readScrollWindow,
  resizePosition,
  visibleWindow,
} from './scrollWindow'

export interface Axes<T> {
  row: T
  column: T
}

export type Axis = keyof Axes<unknown>
export type Ranges = Axes<ItemRange>

function clampToAxis(range: ItemRange, geometry: ScrollGeometry): ItemRange {
  const end = Math.min(range.end, geometry.itemCount)
  return end === range.end ? range : { start: Math.min(range.start, end), end }
}

// 数量变小后，超出的项已经不存在，它们的窗口不能留着。
function keepsWindow(geometry: ScrollGeometry, position: ScrollPosition, range: ItemRange): boolean {
  return range.end <= geometry.itemCount && coversViewport(geometry, position, range)
}

// 按住的滑块要停够下面的时间和帧数才算停下：指针移动可能比帧稀，忙的页面上帧也可能来晚。
const DRAG_REST_MS = 100
const DRAG_REST_FRAMES = 3

/** 上次提交以来移动这条轴的输入：按住的滑块、别的输入，或者没有。 */
type Move = 'drag' | 'other' | null

const origin: Axes<ScrollPosition> = { row: INITIAL_POSITION, column: INITIAL_POSITION }

function advance(geometry: ScrollGeometry, position: ScrollPosition, delta: number, mode: number): ScrollPosition {
  const scale = mode === 1 ? geometry.itemHeight : mode === 2 ? geometry.viewportHeight : 1
  return movePosition(geometry, position, delta * scale)
}

function equal(a: ScrollPosition, b: ScrollPosition): boolean {
  return a.index === b.index && a.offset === b.offset
}

/** 方向从元素一路往上（穿过 slot 和 shadow root）任何一层的 dir、class、style 变化。 */
function observeDirection(node: Element, onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  for (let element: Element | null = node; element != null;) {
    observer.observe(element, { attributes: true, attributeFilter: ['dir', 'class', 'style'] })
    const root = element.getRootNode()
    element = element.assignedSlot
      ?? element.parentElement
      ?? (typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot ? root.host : null)
  }
  return () => observer.disconnect()
}

export interface TableInfinityScroll {
  range: ComputedRef<Ranges>
  /** 外框元素的函数 ref：挂上滚轮和方向监听。 */
  attach: (node: Element | null) => void
  navigate: (next: Axes<ScrollPosition>) => boolean
  navigateAxis: (axis: Axis, next: ScrollPosition) => boolean
  moveAxis: (axis: Axis, delta: number) => boolean
  /** 按物理像素平移视口（手指/笔拖动手势）；正 dx 在 LTR 中向右滚、RTL 中向左滚。 */
  panBy: (deltaX: number, deltaY: number) => boolean
  readPosition: (axis: Axis) => ScrollPosition
  readInlineSign: () => number
  isRowAtEnd: () => boolean
  refreshRows: (wasAtEnd: boolean) => void
  startDrag: (axis: Axis) => void
  dragAxis: (axis: Axis, next: ScrollPosition) => boolean
  endDrag: (axis: Axis) => void
}

export function useTableInfinityScroll(
  axes: Readonly<ShallowRef<Axes<ScrollGeometry>>> | ComputedRef<Axes<ScrollGeometry>>,
  direction: () => 'ltr' | 'rtl' | undefined,
  paint: (position: Axes<ScrollPosition>, range: Ranges, inlineSign: number) => void,
): TableInfinityScroll {
  const range = shallowRef<Ranges>({
    row: readScrollWindow(axes.value.row, origin.row),
    column: readScrollWindow(axes.value.column, origin.column),
  })
  let mounted = range.value
  let position = origin
  let frame: number | null = null
  let inlineSign = 1
  let isDisposed = false

  // 按住的滑块一次移出挂载窗口时，这条轴只挂可见的项，停下后再补回缓冲区。两条轴各有各的滑块、移动和停顿计时。
  const heldThumbs: Axes<boolean> = { row: false, column: false }
  let moves: Axes<Move> = { row: null, column: null }
  const dragMovedAt: Axes<number> = { row: 0, column: 0 }
  const stillFrames: Axes<number> = { row: 0, column: 0 }
  const isPartial: Axes<boolean> = { row: false, column: false }
  let fillFrame: number | null = null

  function planAxis(axis: Axis, isFilling: boolean): ItemRange {
    const geometry = axes.value[axis]
    const target = position[axis]
    const current = mounted[axis]
    const move = moves[axis]
    // 只挂可见项的轴上来了别的输入，就补回缓冲区。
    if (isPartial[axis] && (isFilling || move === 'other')) {
      isPartial[axis] = false
      return readScrollWindow(geometry, target)
    }
    // 从只挂可见项的窗口拖动，按有没有重叠来定，即使那个窗口盖住了视口。
    const isDragFromPartial = isPartial[axis] && move === 'drag'
    if (!isDragFromPartial && keepsWindow(geometry, target, current))
      return current
    const full = readScrollWindow(geometry, target)
    // 和挂载窗口有重叠的移动，缓冲区本来就接得住。
    isPartial[axis] = move === 'drag' && !overlaps(full, current)
    return isPartial[axis] ? visibleWindow(geometry, target) : full
  }

  function isRested(axis: Axis): boolean {
    const frames = ++stillFrames[axis]
    return !heldThumbs[axis]
      || (Date.now() - dragMovedAt[axis] >= DRAG_REST_MS && frames >= DRAG_REST_FRAMES)
  }

  function fillAtRest(): void {
    fillFrame = null
    const filling = {
      row: isPartial.row && isRested('row'),
      column: isPartial.column && isRested('column'),
    }
    if (filling.row || filling.column)
      commit(filling)
    if ((isPartial.row || isPartial.column) && fillFrame === null && !isDisposed)
      fillFrame = requestAnimationFrame(fillAtRest)
  }

  function commit(filling: Axes<boolean> = { row: false, column: false }): void {
    const previous = mounted
    let row = planAxis('row', filling.row)
    let column = planAxis('column', filling.column)
    moves = { row: null, column: null }
    if (row.start === previous.row.start && row.end === previous.row.end)
      row = previous.row
    if (column.start === previous.column.start && column.end === previous.column.end)
      column = previous.column
    if (row !== previous.row || column !== previous.column) {
      mounted = { row, column }
      range.value = mounted
      // 两条轴的窗口一起渲染之后再平移表格，中间没有一帧露出空白；nextTick 仍在浏览器绘制之前。
      void nextTick(() => {
        if (!isDisposed)
          paint(position, mounted, inlineSign)
      })
    }
    else {
      paint(position, mounted, inlineSign)
    }
    if ((isPartial.row || isPartial.column) && fillFrame === null && !isDisposed)
      fillFrame = requestAnimationFrame(fillAtRest)
  }

  function schedule(): void {
    if (frame === null && !isDisposed) {
      frame = requestAnimationFrame(() => {
        frame = null
        commit()
      })
    }
  }

  // 几何变了，在渲染之前换算逻辑位置并提交新窗口，表格和平移在同一次更新里跟上。
  watch(axes, (next, previous) => {
    position = {
      row: previous.row === next.row ? position.row : resizePosition(previous.row, next.row, position.row),
      column: previous.column === next.column ? position.column : resizePosition(previous.column, next.column, position.column),
    }
    if (frame !== null) {
      cancelAnimationFrame(frame)
      frame = null
    }
    commit()
  }, { flush: 'pre' })

  function setPosition(next: Axes<ScrollPosition>): boolean {
    if (equal(position.row, next.row) && equal(position.column, next.column))
      return false
    position = next
    schedule()
    return true
  }

  function navigate(next: Axes<ScrollPosition>): boolean {
    const previous = position
    if (!setPosition(next))
      return false
    for (const axis of ['row', 'column'] as const) {
      if (!equal(previous[axis], next[axis]))
        moves[axis] = 'other'
    }
    return true
  }

  const navigateAxis = (axis: Axis, next: ScrollPosition): boolean => navigate({ ...position, [axis]: next })

  let detach: (() => void) | null = null
  let frameNode: Element | null = null

  function refreshDirection(): void {
    const explicit = direction()
    const node = frameNode
    if (node == null)
      return
    const next = (explicit == null ? isRtlElement(node as HTMLElement) : explicit === 'rtl') ? -1 : 1
    if (next !== inlineSign) {
      inlineSign = next
      schedule()
    }
  }

  function onWheel(event: WheelEvent): void {
    if (event.ctrlKey)
      return
    let { deltaX, deltaY } = event
    if (event.shiftKey && deltaX === 0) {
      deltaX = deltaY
      deltaY = 0
    }
    const current = position
    const handled = navigate({
      row: advance(axes.value.row, current.row, deltaY, event.deltaMode),
      column: advance(axes.value.column, current.column, deltaX * inlineSign, event.deltaMode),
    })
    if (handled)
      event.preventDefault()
  }

  function install(node: Element): () => void {
    refreshDirection()
    const stopDirection = direction() == null ? observeDirection(node, refreshDirection) : null
    if (position !== origin)
      schedule()
    node.addEventListener('wheel', onWheel as EventListener, { passive: false })
    return () => {
      stopDirection?.()
      node.removeEventListener('wheel', onWheel as EventListener)
    }
  }

  function attach(node: Element | null): void {
    if (node === frameNode)
      return
    detach?.()
    detach = null
    frameNode = node
    if (node != null)
      detach = install(node)
  }

  // 方向改由调用方指定、或改回继承时，重新决定要不要盯着祖先的方向。
  watch(direction, () => {
    const node = frameNode
    if (node == null)
      return
    detach?.()
    detach = install(node)
  })

  onScopeDispose(() => {
    isDisposed = true
    detach?.()
    detach = null
    if (frame !== null)
      cancelAnimationFrame(frame)
    if (fillFrame !== null)
      cancelAnimationFrame(fillFrame)
    frame = null
    fillFrame = null
  })

  // 数量变小后，挂载窗口可能还留在轴外，直到下一次提交换掉它：只渲染还存在的项。
  const visibleRange = computed<Ranges>(() => {
    const current = range.value
    const row = clampToAxis(current.row, axes.value.row)
    const column = clampToAxis(current.column, axes.value.column)
    return row === current.row && column === current.column ? current : { row, column }
  })

  return {
    range: visibleRange,
    attach,
    navigate,
    navigateAxis,
    moveAxis: (axis, delta) => navigateAxis(axis, movePosition(axes.value[axis], position[axis], delta)),
    panBy: (deltaX, deltaY) => navigate({
      row: movePosition(axes.value.row, position.row, deltaY),
      column: movePosition(axes.value.column, position.column, deltaX * inlineSign),
    }),
    readPosition: axis => position[axis],
    readInlineSign: () => inlineSign,
    isRowAtEnd: () => isAtEnd(axes.value.row, position.row),
    // 立刻提交，变矮的行留下的空白不会露出一帧。
    refreshRows(wasAtEnd) {
      position = { ...position, row: anchorPosition(axes.value.row, position.row, wasAtEnd) }
      commit()
    },
    startDrag(axis) {
      heldThumbs[axis] = true
      dragMovedAt[axis] = Date.now()
      stillFrames[axis] = 0
    },
    dragAxis(axis, next) {
      if (!setPosition({ ...position, [axis]: next }))
        return false
      // 只有按住的滑块的移动才挂只含可见项的窗口。
      moves[axis] = heldThumbs[axis] ? 'drag' : 'other'
      dragMovedAt[axis] = Date.now()
      stillFrames[axis] = 0
      return true
    },
    endDrag(axis) {
      heldThumbs[axis] = false
    },
  }
}
