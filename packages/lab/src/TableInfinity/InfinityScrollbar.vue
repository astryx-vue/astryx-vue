<script setup lang="ts">
/**
 * @file InfinityScrollbar.vue
 * @input 一条轴的几何和逻辑位置的导航函数
 * @output 跨整个范围的键盘与指针控制：点轨道跳转、拖滑块、Home/End/PageUp/PageDown/方向键
 * @position lab TableInfinity 自绘的滚动条，视口本身只裁剪不滚动
 */
import type { ScrollGeometry, ScrollPosition } from './scrollWindow'
import { computed, onBeforeUnmount } from 'vue'
import {
  endPosition,
  INITIAL_POSITION,
  logicalPosition,
  positionAtFraction,
} from './scrollWindow'

const props = withDefaults(defineProps<{
  geometry: ScrollGeometry
  /** 视口的 id。 */
  controls: string
  label: string
  thumbHeight: number
  /** 滑块元素挂上、卸下时回调，平移和 aria-valuenow 由调用方直接写。 */
  thumbRef: (element: HTMLElement | null) => void
  orientation?: 'vertical' | 'horizontal'
  readInlineSign: () => number
  navigate: (position: ScrollPosition) => boolean
  move: (delta: number) => boolean
  /** 沿逻辑轴向前（1）或向后（-1）走一项。 */
  step: (direction: 1 | -1) => boolean
  onDragStart: () => void
  onDrag: (position: ScrollPosition) => boolean
  onDragEnd: () => void
  readFraction: () => number
}>(), { orientation: 'vertical' })

let drag: { pointer: number, start: number, fraction: number, sign: number } | null = null

// 拖着滑块时滚动条被卸下，也要结束这次拖动。
onBeforeUnmount(() => {
  if (drag !== null) {
    drag = null
    props.onDragEnd()
  }
})

const isVertical = computed(() => props.orientation === 'vertical')
const extent = computed(() => props.geometry.viewportHeight)
const travel = computed(() => extent.value - props.thumbHeight)
const valueMax = computed(() => logicalPosition(props.geometry, endPosition(props.geometry)))
const trackStyle = computed(() => (isVertical.value ? { blockSize: `${extent.value}px` } : undefined))
const thumbStyle = computed(() => (isVertical.value
  ? { blockSize: `${props.thumbHeight}px` }
  : { inlineSize: `${props.thumbHeight}px` }))

function axisSign(): number {
  return isVertical.value ? 1 : props.readInlineSign()
}

function bindThumb(element: unknown): void {
  props.thumbRef(element instanceof HTMLElement ? element : null)
}

function onTrackPointerdown(event: PointerEvent): void {
  if (event.button !== 0 || event.target !== event.currentTarget)
    return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  let local: number
  if (isVertical.value)
    local = event.clientY - rect.top
  else
    local = axisSign() === 1 ? event.clientX - rect.left : rect.right - event.clientX
  props.navigate(positionAtFraction(props.geometry, local / extent.value))
}

function onKeydown(event: KeyboardEvent): void {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return
  const forward = isVertical.value ? 'ArrowDown' : 'ArrowRight'
  const backward = isVertical.value ? 'ArrowUp' : 'ArrowLeft'
  switch (event.key) {
    case 'Home':
      props.navigate(INITIAL_POSITION)
      break
    case 'End':
      props.navigate(endPosition(props.geometry))
      break
    case 'PageDown':
      props.move(extent.value)
      break
    case 'PageUp':
      props.move(-extent.value)
      break
    case forward:
      props.step(axisSign() > 0 ? 1 : -1)
      break
    case backward:
      props.step(axisSign() > 0 ? -1 : 1)
      break
    default:
      return
  }
  event.preventDefault()
}

function onThumbPointerdown(event: PointerEvent): void {
  if (event.button !== 0 || travel.value <= 0 || drag !== null)
    return
  event.preventDefault()
  const thumb = event.currentTarget as HTMLElement
  thumb.focus({ preventScroll: true })
  thumb.setPointerCapture(event.pointerId)
  drag = {
    pointer: event.pointerId,
    start: isVertical.value ? event.clientY : event.clientX,
    fraction: props.readFraction(),
    sign: axisSign(),
  }
  props.onDragStart()
}

function onThumbPointermove(event: PointerEvent): void {
  const active = drag
  if (active?.pointer !== event.pointerId || travel.value <= 0)
    return
  const coordinate = isVertical.value ? event.clientY : event.clientX
  props.onDrag(positionAtFraction(
    props.geometry,
    active.fraction + (active.sign * (coordinate - active.start)) / travel.value,
  ))
}

function onLostPointerCapture(event: PointerEvent): void {
  if (drag?.pointer === event.pointerId) {
    drag = null
    props.onDragEnd()
  }
}
</script>

<template>
  <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 点轨道跳转只是指针的捷径，键盘由滑块上的 role="scrollbar" 负责。 -->
  <div
    class="astryx-table-infinity__track"
    :data-orientation="orientation"
    :style="trackStyle"
    @pointerdown="onTrackPointerdown"
  >
    <div
      :ref="bindThumb"
      class="astryx-table-infinity__thumb"
      :data-orientation="orientation"
      :style="thumbStyle"
      role="scrollbar"
      tabindex="0"
      :aria-orientation="orientation"
      :aria-label="label"
      :aria-controls="controls"
      aria-valuemin="0"
      :aria-valuemax="valueMax"
      aria-valuenow="0"
      @keydown="onKeydown"
      @pointerdown="onThumbPointerdown"
      @pointermove="onThumbPointermove"
      @lostpointercapture="onLostPointerCapture"
    />
  </div>
</template>
