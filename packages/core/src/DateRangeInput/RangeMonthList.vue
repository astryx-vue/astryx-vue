<script setup lang="ts">
import type { MonthRows } from '../DateInput/monthRows.js'
import type { CalendarMonth, CalendarSystem } from '../utils/calendarSystem.js'
import type { PlainDate } from '../utils/plainDate.js'
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, shallowRef, useTemplateRef, watch } from 'vue'
import { PASSIVE } from '../DateInput/scrollSettle.js'
import { calendarMonthOf } from '../utils/calendarSystem.js'
import { plainDateToISO } from '../utils/plainDate.js'
import { monthAtOffset, monthOffsets, monthWeekCount, mountedMonths } from './rangeMonthLayout.js'

/**
 * 日期范围底部面板的月份。紧凑屏幕上竖着排在面板自己的滚动区里，否则两个月并排、
 * 后面的月份横着滚进来，停在某个月的开头。能滚到的月份很多（没有界限时前后各五十年），
 * 只挂看得见的几个月和键盘焦点所在的那个月，其余的用算好的位置占着。
 */

const props = defineProps<{
  calendar: CalendarSystem
  rows: MonthRows
  /** 打开时停在顶上（竖排）或第一列（并排）的那一排。 */
  openRow: number
  /** 一周从第几天排起，0 是周日。 */
  weekStart: number
  /** 竖排；否则两个月并排。 */
  isCompact: boolean
  /** 竖排时滚动的元素：底部面板的内容区。 */
  scroller: HTMLElement | null
  /** 竖排时粘在滚动区顶上的部分（标题、预设、星期行），月份滚到它下面。 */
  stickyStart: HTMLElement | null
}>()

defineSlots<{
  month: (scope: { row: number, month: CalendarMonth, focusDate: PlainDate | null, onView: (date: PlainDate) => void }) => unknown
}>()

/** 并排两个月之间的空隙。 */
const COLUMN_GAP = 24
/** 量到之前按默认主题估的尺寸。 */
const ESTIMATED_TITLE = 44
const ESTIMATED_WEEK = 40
const ESTIMATED_VIEW = 640
/** 看得见的月份两边各多挂几个，快速滚动时不露空白。 */
const OVERSCAN = 1

const list = useTemplateRef<HTMLElement>('list')
const columns = useTemplateRef<HTMLElement>('columns')
const titleSize = shallowRef(ESTIMATED_TITLE)
const weekSize = shallowRef(ESTIMATED_WEEK)
/**
 * 竖排：滚动区顶上在列表里的位置；并排：滚过了几个像素。量到尺寸、滚到打开的月份之前，
 * 先当作已经停在打开的月份上，第一次渲染挂的就是那几个月。
 */
const scrolled = shallowRef(0)
const viewSize = shallowRef(0)
const stickySize = shallowRef(0)
/** 并排时一列的宽度，量到之前是 0。 */
const columnSize = shallowRef(0)
const focusDate = shallowRef<PlainDate | null>(null)
/** 键盘焦点所在的月份，滚出视野也挂着。 */
const focusRow = shallowRef<number | null>(null)
/** 已经滚到过打开的月份，之后挂哪些月份跟着真实的滚动位置走。 */
const positioned = shallowRef(false)

const weekCounts = computed(() => props.isCompact
  ? Array.from({ length: props.rows.count }, (_, row) => monthWeekCount(props.rows.monthAt(row), props.weekStart))
  : [])
const offsets = computed(() => monthOffsets(weekCounts.value, titleSize.value, weekSize.value))
const pitch = computed(() => columnSize.value + COLUMN_GAP)

function resetToOpening(): void {
  positioned.value = false
  scrolled.value = props.isCompact ? offsets.value[props.openRow]! : 0
}

resetToOpening()

const mounted = computed(() => {
  const count = props.rows.count
  if (props.isCompact) {
    const top = scrolled.value + stickySize.value
    const first = monthAtOffset(offsets.value, top)
    const last = monthAtOffset(offsets.value, scrolled.value + (viewSize.value || ESTIMATED_VIEW))
    return mountedMonths(first, last, count, OVERSCAN, focusRow.value)
  }
  const first = positioned.value ? Math.round(scrolled.value / pitch.value) : props.openRow
  return mountedMonths(first, first + 1, count, columnSize.value > 0 ? OVERSCAN : 0, focusRow.value)
})

let rtl = false
let scrollFrame = 0
let observer: ResizeObserver | null = null
const detachers: Array<() => void> = []

/** 列表顶上在竖排滚动区内容里的位置。 */
function listTop(scroller: HTMLElement): number {
  const element = list.value
  if (element == null)
    return 0
  return element.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
}

function horizontalOffset(row: number): number {
  const distance = row * pitch.value
  return rtl ? -distance : distance
}

function readScroll(): void {
  if (props.isCompact) {
    const scroller = props.scroller
    if (scroller != null)
      scrolled.value = scroller.scrollTop - listTop(scroller)
    return
  }
  const element = columns.value
  if (element != null)
    scrolled.value = rtl ? -element.scrollLeft : element.scrollLeft
}

function onScroll(): void {
  if (scrollFrame !== 0)
    return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    readScroll()
  })
}

/**
 * 第一次量到尺寸时滚到打开的月份。并排时列宽刚量到，轨道还按旧的宽度排着，
 * 这时滚过去会被浏览器截在开头，所以等轨道按列宽排好再滚。
 */
function positionOnce(): void {
  if (positioned.value)
    return
  if (props.isCompact) {
    if ((props.scroller?.clientHeight ?? 0) <= 0)
      return
    positioned.value = true
    showMonth(props.openRow, true)
    return
  }
  if (columnSize.value <= 0)
    return
  void nextTick(() => {
    if (positioned.value)
      return
    positioned.value = true
    showMonth(props.openRow, true)
  })
}

/** 量月份标题、周行、视口和粘性头部的尺寸。界面还没排版（测试环境、面板还没显示）时保留估计值。 */
function measure(): void {
  if (props.isCompact) {
    const scroller = props.scroller
    viewSize.value = scroller?.clientHeight ?? 0
    stickySize.value = props.stickyStart?.offsetHeight ?? 0
    const title = list.value?.querySelector<HTMLElement>('.astryx-date-range-sheet-month-title')
    const week = list.value?.querySelector<HTMLElement>('.astryx-calendar-row')
    if ((title?.offsetHeight ?? 0) > 0)
      titleSize.value = title!.offsetHeight
    if ((week?.offsetHeight ?? 0) > 0)
      weekSize.value = week!.offsetHeight
  }
  else {
    const element = columns.value
    if (element != null && element.clientWidth > 0) {
      rtl = getComputedStyle(element).direction === 'rtl'
      columnSize.value = (element.clientWidth - COLUMN_GAP) / 2
    }
  }
  positionOnce()
  if (positioned.value)
    readScroll()
}

/** 让第 `row` 排的月份马上进入视野（不做滚动动画）。`atStart` 时一定停在顶上或第一列。 */
function showMonth(target: number, atStart = false): void {
  const row = Math.min(props.rows.count - 1, Math.max(0, target))
  if (props.isCompact) {
    const scroller = props.scroller
    if (scroller == null)
      return
    const top = offsets.value[row]!
    const bottom = offsets.value[row + 1]!
    const viewTop = scrolled.value + stickySize.value
    const viewBottom = scrolled.value + (viewSize.value || ESTIMATED_VIEW)
    if (!atStart && top >= viewTop && bottom <= viewBottom)
      return
    scroller.scrollTop = listTop(scroller) + top - stickySize.value
    if (positioned.value)
      readScroll()
    else
      scrolled.value = top - stickySize.value
    return
  }
  const element = columns.value
  if (element == null || !positioned.value)
    return
  const first = Math.round(scrolled.value / pitch.value)
  if (!atStart && (row === first || row === first + 1))
    return
  const column = Math.min(Math.max(0, props.rows.count - 2), atStart || row < first ? row : row - 1)
  element.scrollLeft = horizontalOffset(column)
  readScroll()
}

/** 键盘把焦点挪出了一个月：让那个月进入视野，挂好以后把焦点交给那一天。 */
function onView(date: PlainDate): void {
  const row = props.rows.rowOf(calendarMonthOf(props.calendar, date))
  focusDate.value = date
  focusRow.value = row
  showMonth(row)
  const iso = plainDateToISO(date)
  void nextTick(() => list.value?.querySelector<HTMLElement>(`[data-date="${iso}"]:not(.is-other-month)`)?.focus({ preventScroll: true }))
}

function onFocusIn(event: FocusEvent): void {
  const month = (event.target as Element | null)?.closest<HTMLElement>('[data-row]')
  if (month != null)
    focusRow.value = Number(month.dataset.row)
}

function onFocusOut(event: FocusEvent): void {
  const next = event.relatedTarget
  if (!(next instanceof Node) || !list.value?.contains(next))
    focusRow.value = null
}

function scrollTarget(): HTMLElement | null {
  return props.isCompact ? props.scroller : columns.value
}

function attach(): void {
  for (const detach of detachers.splice(0))
    detach()
  observer?.disconnect()
  const target = scrollTarget()
  if (target == null)
    return
  target.addEventListener('scroll', onScroll, PASSIVE)
  detachers.push(() => target.removeEventListener('scroll', onScroll, PASSIVE))
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(measure)
    observer.observe(target)
    if (list.value != null)
      observer.observe(list.value)
  }
  measure()
}

onMounted(attach)
watch(() => [props.isCompact, props.scroller], () => {
  resetToOpening()
  void nextTick(attach)
})
// 新挂上的月份要量周行和标题：主题和文字大小决定它们多高。尺寸不变时这一步什么都不改。
onUpdated(() => {
  if (props.isCompact)
    measure()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(scrollFrame)
  observer?.disconnect()
  for (const detach of detachers.splice(0))
    detach()
})

defineExpose({ showMonth })
</script>

<template>
  <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 只记下键盘焦点在哪个月，好让那个月滚出视野时还挂着。 -->
  <div
    v-if="isCompact"
    ref="list"
    class="astryx-date-range-sheet-list"
    :style="{ blockSize: `${offsets[offsets.length - 1]}px` }"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <div
      v-for="row in mounted"
      :key="row"
      class="astryx-date-range-sheet-month"
      :data-row="row"
      :style="{ insetBlockStart: `${offsets[row]}px` }"
    >
      <slot name="month" :row="row" :month="rows.monthAt(row)" :focus-date="focusDate" :on-view="onView" />
    </div>
  </div>
  <div v-else ref="columns" class="astryx-date-range-sheet-columns">
    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 同上：只记下键盘焦点在哪个月。 -->
    <div
      ref="list"
      class="astryx-date-range-sheet-track"
      :style="columnSize > 0 ? { gridTemplateColumns: `repeat(${rows.count}, ${columnSize}px)`, columnGap: `${COLUMN_GAP}px` } : { columnGap: `${COLUMN_GAP}px` }"
      @focusin="onFocusIn"
      @focusout="onFocusOut"
    >
      <div
        v-for="row in mounted"
        :key="row"
        class="astryx-date-range-sheet-month"
        :data-row="row"
        :style="columnSize > 0 ? { gridColumn: String(row + 1) } : undefined"
      >
        <slot name="month" :row="row" :month="rows.monthAt(row)" :focus-date="focusDate" :on-view="onView" />
      </div>
    </div>
  </div>
</template>
