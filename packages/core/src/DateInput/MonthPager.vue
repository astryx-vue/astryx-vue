<script setup lang="ts">
import type { WeekStartsOn } from '../composables/useDateRange.js'
import type { PanGestureRecognizer } from '../gestures/PanGestureRecognizer.js'
import type { CalendarSystem } from '../utils/calendarSystem.js'
import type { PlainDate } from '../utils/plainDate.js'
import type { MonthRows } from './monthRows.js'
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'
import { usePager } from '../composables/internal/usePager.js'
import { calendarMonthOf } from '../utils/calendarSystem.js'
import { plainDateToISO } from '../utils/plainDate.js'
import { paneRows } from './monthRows.js'
import { attachPagerTouchSplit, PAGER_DECISION_TRAVEL } from './pagerTouchSplit.js'
import TouchMonthGrid from './TouchMonthGrid.vue'
import { useTouchWeekdays } from './touchWeekdays.js'

/**
 * 手指下的月历：像 UIDatePicker 的内嵌日历一样按月翻页（上游 MonthPager.tsx），走共用翻页器
 * （composables/internal/usePager.ts），不靠浏览器的滚动吸附。
 *
 * - 一次松手或一次箭头最多翻一个月，按 UIKit 的分页曲线落定；标题跟着拖动走，内容过半就换月。
 * - 只挂目标月两边各 {@link OVERSCAN} 个月，挂着的窗口跟着目标走。
 * - 只有正在显示的那个月有 Tab 停靠点。
 *
 * 和 TouchMonthScroller 的属性、事件、`scrollToMonth` 一样，面板按主指针二选一。
 */

const props = defineProps<{
  calendar: CalendarSystem
  rows: MonthRows
  /** 挂载时停在第几排。 */
  initialRow: number
  selected?: Date | null
  min?: Date
  max?: Date
  isDateDisabled?: (date: Date) => boolean
  dateConstraints?: ReadonlyArray<(date: Date) => boolean>
  weekStartsOn?: WeekStartsOn
  today: Date
}>()

const emit = defineEmits<{
  pick: [date: Date]
  /** 手指或它松手后的落定把日历带到的月份；调用方自己引导的翻页不报。 */
  visible: [row: number]
}>()

/** 目标月两边各挂几个月：UIKit 的日历留着七页。一次松手或一次箭头最多走一个月，窗口跟着目标就总能盖住屏幕上的页。 */
const OVERSCAN = 3

const viewport = useTemplateRef<HTMLElement>('viewport')
const track = useTemplateRef<HTMLElement>('track')
const clampRow = (row: number): number => Math.min(props.rows.count - 1, Math.max(0, row))
/** 翻页器的目标月；挂着的窗口跟着它。 */
const centerRow = shallowRef(clampRow(props.initialRow))
const focusDate = shallowRef<PlainDate | null>(null)
const visibleRows = computed(() => paneRows(centerRow.value, props.rows.count, OVERSCAN))
const weekdays = useTouchWeekdays(() => props.weekStartsOn)

/** 最近一次报给面板的月份，一次拖动每越过一个月只报一次。 */
let reportedRow = centerRow.value

function report(row: number): void {
  if (row === reportedRow)
    return
  reportedRow = row
  emit('visible', row)
}

const pager = usePager({
  name: 'DateInput.monthPager',
  viewport: () => viewport.value,
  track: () => track.value,
  count: () => props.rows.count,
  gap: 0,
  index: () => centerRow.value,
  isPanEnabled: () => true,
  isControlledChangeAnimated: () => true,
  // UIKit 在底部面板里的分法（pagerTouchSplit.ts，MEASUREMENTS.md M-DP01）：横竖任一方向走到起步距离时定归属，
  // 那时横向也走到了才归日历。
  panAxisRatio: 0,
  panShouldBegin: (recognizer: PanGestureRecognizer) =>
    Math.abs(recognizer.totalTranslation().x) >= PAGER_DECISION_TRAVEL,
  // 松手选中的月份：只挪挂着的窗口。标题由拖动和落定自己报（见下）。
  onIndexChange: (index) => {
    centerRow.value = index
  },
  // 停稳了：不论中间几帧显示的是什么，标题都落在日历停住的那个月。
  onSettle: index => report(index),
})

const nearestRow = (): number => clampRow(pager.nearestPage(pager.presentation()))

let settleFrame = 0

/** 松手之后跟着落定逐帧报月份，过半就换；头两帧不报，免得面板的重新渲染挤掉落定的第一帧。 */
function followSettle(): void {
  cancelAnimationFrame(settleFrame)
  let frames = 0
  const step = (): void => {
    frames += 1
    if (frames > 2)
      report(nearestRow())
    settleFrame = frames <= 2 || pager.isSettling() ? requestAnimationFrame(step) : 0
  }
  settleFrame = requestAnimationFrame(step)
}

/** 箭头、键盘或滚轮点名了月份：它打断的落定不再报，标题留在点名的那个月。 */
function stopFollowingSettle(): void {
  cancelAnimationFrame(settleFrame)
  settleFrame = 0
}

// 标题跟着拖动走：报离内容偏移最近的那个月，内容过半就换（UIDatePicker 的 `pager.titleFollows`）。
// 翻页器自己的监听先跑，这里读到的就是这一步写下的位置。
const removePanListener = pager.pan.addListener((recognizer) => {
  const state = recognizer.state
  if (state === 'began' || state === 'changed')
    report(nearestRow())
  else if (state === 'ended' || state === 'cancelled')
    followSettle()
})

/** 让第 `target` 排停在视口里。挂着的窗口之外没有那一页，跳这么远也不值得做动画：直接到位。 */
function scrollToMonth(target: number, behavior: ScrollBehavior = 'smooth'): void {
  stopFollowingSettle()
  const row = clampRow(target)
  reportedRow = row
  // 已经是翻页器的目标（比如滚轮停在正显示的月份上关掉）：什么都不动，正在走的落定照常走完。
  if (row === pager.target()) {
    centerRow.value = row
    return
  }
  const animated = behavior === 'smooth' && Math.abs(row - pager.target()) <= OVERSCAN
  pager.goTo(row, animated)
  centerRow.value = row
}

/** 键盘把焦点挪出了这个月：翻到那个月并报出来，等那一天挂好再把焦点交给它。 */
function onView(date: PlainDate): void {
  focusDate.value = date
  const row = clampRow(props.rows.rowOf(calendarMonthOf(props.calendar, date)))
  scrollToMonth(row, 'smooth')
  emit('visible', row)
  const iso = plainDateToISO(date)
  // preventScroll：日历已经在翻过去，浏览器再把它滚进视野会把视口挪到轨道下面。
  void nextTick(() => viewport.value?.querySelector<HTMLElement>(`[data-date="${iso}"]:not(.is-other-month)`)?.focus({ preventScroll: true }))
}

let detachTouchSplit: (() => void) | null = null

onMounted(() => {
  // 在底部面板里，没定归属之前的移动和归日历的拖动都不交给面板。
  if (viewport.value != null)
    detachTouchSplit = attachPagerTouchSplit(viewport.value)
})

onBeforeUnmount(() => {
  stopFollowingSettle()
  removePanListener()
  detachTouchSplit?.()
})

defineExpose({ scrollToMonth })
</script>

<template>
  <div class="astryx-date-touch-months">
    <div class="astryx-calendar-weekdays astryx-date-touch-weekdays" aria-hidden="true">
      <div v-for="(name, index) in weekdays" :key="index" class="astryx-calendar-weekday">
        {{ name }}
      </div>
    </div>
    <div ref="viewport" class="astryx-date-touch-pager" data-scroller="months">
      <div ref="track" class="astryx-date-touch-pager-track">
        <div
          v-for="row in visibleRows"
          :key="row"
          class="astryx-date-touch-pager-pane"
          :style="{ insetInlineStart: `${row * 100}%` }"
        >
          <TouchMonthGrid
            :calendar="calendar"
            :month="rows.monthAt(row)"
            :selected="selected"
            :min="min"
            :max="max"
            :is-date-disabled="isDateDisabled"
            :date-constraints="dateConstraints"
            :week-starts-on="weekStartsOn"
            :today="today"
            :weekdays="false"
            :focus-date="focusDate"
            :tab-stop="row === centerRow"
            @pick="emit('pick', $event)"
            @update:view="onView"
          />
        </div>
      </div>
    </div>
  </div>
</template>
