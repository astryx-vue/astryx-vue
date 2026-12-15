<script setup lang="ts">
import type { CalendarDate } from '@internationalized/date'
import type { ISODateRange, WeekStartsOn } from '../composables/useDateRange.js'
import type { CalendarMonth, CalendarSystem } from '../utils/calendarSystem.js'
import type { ISODateString } from '../utils/dateTypes.js'
import type { PlainDate } from '../utils/plainDate.js'
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import { calendarISO, formatWeekdayDate, sameCalendarDay, toCalendarDate, weekStartIndex } from '../Calendar/calendarDate.js'
import { toCalendarDay } from '../Calendar/calendarMonths.js'
import { isCalendarDateDisabled, isOutsideCalendarBounds } from '../Calendar/useCalendarConstraints.js'
import { buildMonthWeeks } from '../Calendar/useCalendarGrid.js'
import { resolveCalendarKey } from '../Calendar/useCalendarKeyboard.js'
import { formatDayNumber, standaloneShortWeekdayNames, weekdayNames } from '../locale/format.js'
import { useAstryxLocale, useComponentMessages } from '../locale/index.js'
import { calendarMessages } from '../locale/messages/calendar.js'
import { formatCalendarMonthLabel } from '../utils/calendarFormat.js'
import { calendarDayOfMonth, isInCalendarMonth } from '../utils/calendarSystem.js'
import { plainDateFromISO } from '../utils/plainDate.js'
import '../../styles/calendar.css'

const props = withDefaults(defineProps<{
  calendar: CalendarSystem
  /** 显示的历法月。 */
  month: CalendarMonth
  selected?: Date | null
  min?: Date
  max?: Date
  isDateDisabled?: (date: Date) => boolean
  dateConstraints?: ReadonlyArray<(date: Date) => boolean>
  weekStartsOn?: WeekStartsOn
  /** 今天。由面板在挂载后读好传进来，服务端渲染和水合时不读时钟。 */
  today: Date
  /** 是否在格子上方画星期表头。月份滚动器把表头画在滚动区外面，每个月就不再画。 */
  weekdays?: boolean
  /** 键盘焦点所在的日子。落在这个月里时，这一天是这个月唯一能 Tab 到的格子。 */
  focusDate?: PlainDate | null
  /**
   * 这个月有没有 Tab 停靠点。手指下的翻页月历只给正在显示的那个月：旁边的月份挂在屏幕外，
   * Tab 进去会把裁切的视口滚到轨道下面。
   */
  tabStop?: boolean
  /** `range` 时按区间画：`range` 两端填色、中间一条色带；有 `rangeStart` 时只画这个起点。 */
  mode?: 'single' | 'range'
  /** 区间模式里画出来的区间（ISO 日期）。 */
  range?: ISODateRange | null
  /** 区间模式里已经点下、还在等结束日期的起点（ISO 日期）。 */
  rangeStart?: string | null
  /** 画不画相邻月份的日子。不画时那些格子留空。 */
  hasOutsideDays?: boolean
  /** 每个月只排它需要的周数；默认固定六行，几个月并排时一样高。 */
  hasVariableRowCount?: boolean
}>(), {
  weekdays: true,
  focusDate: null,
  tabStop: true,
  mode: 'single',
  range: null,
  rangeStart: null,
  hasOutsideDays: true,
  hasVariableRowCount: false,
})

const emit = defineEmits<{
  'pick': [date: Date]
  /** 键盘把焦点挪出了这个月，参数是焦点落到的那天。 */
  'update:view': [date: PlainDate]
}>()

const locale = useAstryxLocale()
const messages = useComponentMessages({ calendar: calendarMessages })
const weekStart = computed(() => weekStartIndex(props.weekStartsOn))
const selectedDate = computed(() => props.selected ? toCalendarDate(props.selected) : null)
const todayDate = computed(() => toCalendarDate(props.today))
const root = useTemplateRef<HTMLElement>('root')
/** 区间模式下画出来的两端：标着的起点只画它自己，否则是整段区间。 */
const ends = computed<ISODateRange | null>(() => {
  if (props.mode !== 'range')
    return null
  if (props.rangeStart != null)
    return { start: props.rangeStart, end: props.rangeStart }
  return props.range
})
const anchor = computed(() => props.mode === 'range'
  ? (ends.value ? toCalendarDay(plainDateFromISO(ends.value.start as ISODateString)) : null)
  : selectedDate.value)
// 能 Tab 到的那一天：键盘焦点所在的日子，没有就是这个月里的已选日期（区间的起点），再没有就是月初。
const focused = shallowRef<CalendarDate>(
  anchor.value && isInCalendarMonth(anchor.value, props.month)
    ? anchor.value
    : toCalendarDay(props.month.start),
)

const headers = computed(() => {
  const shorts = standaloneShortWeekdayNames(locale.value)
  const longs = weekdayNames(locale.value, 'long')
  return Array.from({ length: 7 }, (_, index) => {
    const day = (index + weekStart.value) % 7
    return { short: shorts[day] ?? '', long: longs[day] ?? '' }
  })
})

const weeks = computed(() => buildMonthWeeks(props.calendar, props.month, weekStart.value, props.hasVariableRowCount))
const label = computed(() => formatCalendarMonthLabel(props.calendar, props.month, locale.value))

function blocked(date: CalendarDate): boolean {
  return isCalendarDateDisabled(date, {
    min: props.min,
    max: props.max,
    isDateDisabled: props.isDateDisabled,
    dateConstraints: props.dateConstraints,
  })
}

function dayLabel(date: CalendarDate, isStart: boolean, isEnd: boolean): string {
  const named = formatWeekdayDate(date, locale.value, props.calendar)
  if (isStart && isEnd)
    return messages.value.calendar.rangeBoth(named)
  if (isStart)
    return messages.value.calendar.rangeStartName(named)
  if (isEnd)
    return messages.value.calendar.rangeEndName(named)
  return named
}

/** 每一格要画的状态：选中、区间色带和两端、今天、禁用和读屏名字。 */
const cells = computed(() => weeks.value.map(week => week.days.map((day) => {
  const span = ends.value
  const inRange = span != null && !day.outside && day.iso >= span.start && day.iso <= span.end
  const isStart = inRange && day.iso === span!.start
  const isEnd = inRange && day.iso === span!.end
  const selected = !day.outside && (props.mode === 'range'
    ? isStart || isEnd
    : !!selectedDate.value && sameCalendarDay(day.date, selectedDate.value))
  return {
    ...day,
    shown: props.hasOutsideDays || !day.outside,
    selected,
    inRange,
    isStart,
    isEnd,
    today: !day.outside && sameCalendarDay(day.date, todayDate.value),
    disabled: day.outside || blocked(day.date),
    label: dayLabel(day.date, isStart, isEnd),
  }
})))

// 翻到别的月时焦点跟过去，保留第几天，那个月没有这一天就落在月底。
watch(() => props.month, (month) => {
  if (isInCalendarMonth(focused.value, month))
    return
  const day = Math.min(calendarDayOfMonth(props.calendar, focused.value), month.length)
  focused.value = toCalendarDay(month.start).add({ days: day - 1 })
}, { immediate: true })

// 已选日期从外面换了（输入框、滚轮），这个月的 Tab 停靠点跟着落到新选的那天。
watch(selectedDate, (date, previous) => {
  if (date != null && isInCalendarMonth(date, props.month) && !(previous != null && sameCalendarDay(date, previous)))
    focused.value = date
})

watch(() => props.focusDate, (date) => {
  if (date != null && isInCalendarMonth(date, props.month))
    focused.value = toCalendarDay(date)
}, { immediate: true })

function pick(date: CalendarDate, outside: boolean): void {
  if (outside || blocked(date))
    return
  focused.value = date
  emit('pick', new Date(date.year, date.month - 1, date.day))
}

function onKeydown(event: KeyboardEvent): void {
  const move = resolveCalendarKey({
    key: event.key,
    shiftKey: event.shiftKey,
    rtl: typeof document !== 'undefined' && document.documentElement.dir === 'rtl',
    focused: focused.value,
    weekStartsOn: weekStart.value,
    numberOfMonths: 1,
    viewStart: toCalendarDay(props.month.start),
    calendar: props.calendar,
    isOutOfBounds: date => isOutsideCalendarBounds(date, props.min, props.max),
    isDisabled: date => blocked(date),
  })
  if (!move)
    return
  event.preventDefault()
  focused.value = move.date
  if (!isInCalendarMonth(move.date, props.month)) {
    emit('update:view', { year: move.date.year, month: move.date.month, day: move.date.day })
    return
  }
  const iso = calendarISO(move.date)
  void nextTick(() => root.value?.querySelector<HTMLElement>(`[data-date="${iso}"]:not(.is-other-month)`)?.focus({ preventScroll: true }))
}
</script>

<template>
  <div
    ref="root"
    class="astryx-calendar-grid astryx-date-touch-grid"
    role="grid"
    :aria-label="label"
    tabindex="-1"
    @keydown="onKeydown"
  >
    <div v-if="weekdays" class="astryx-calendar-weekdays" role="row">
      <div
        v-for="day in headers"
        :key="day.long"
        class="astryx-calendar-weekday"
        role="columnheader"
        :aria-label="day.long"
      >
        {{ day.short }}
      </div>
    </div>
    <div v-for="(week, rowIndex) in cells" :key="rowIndex" class="astryx-calendar-row" role="row">
      <div
        v-for="day in week"
        :key="day.iso"
        class="astryx-calendar-gridcell"
        role="gridcell"
        :aria-selected="mode === 'range' ? day.inRange : undefined"
      >
        <button
          v-if="day.shown"
          type="button"
          class="astryx-calendar-cell"
          :class="{
            'is-selected': day.selected,
            'is-in-range': day.inRange,
            'is-range-start': day.isStart,
            'is-range-end': day.isEnd,
            'is-today': day.today,
            'is-disabled': day.disabled,
            'is-other-month': day.outside,
          }"
          :data-date="day.iso"
          :tabindex="tabStop && !day.outside && sameCalendarDay(day.date, focused) ? 0 : -1"
          :aria-disabled="day.disabled || undefined"
          :aria-current="day.today ? 'date' : undefined"
          :aria-label="day.label"
          @click="pick(day.date, day.outside)"
        >
          <span class="astryx-calendar-day">{{ formatDayNumber(day.day, locale) }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
