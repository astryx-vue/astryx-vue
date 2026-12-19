<script setup lang="ts">
import type { WeekStartsOn } from '../composables/useDateRange.js'
import type { CalendarSystem } from '../utils/calendarSystem.js'
import type { DateRange, DateRangePreset } from './types.js'
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import BottomSheet from '../BottomSheet/BottomSheet.vue'
import Button from '../Button/Button.vue'
import { formatWeekdayDate, toCalendarDate } from '../Calendar/calendarDate.js'
import { useAnnouncer } from '../composables/internal/announce.js'
import { useMatchWhileRead } from '../composables/internal/presentation.js'
import { applyRangeClick, isDayOutsideSpan, isSameRange, resolveWeekStart } from '../composables/useDateRange.js'
import TouchMonthGrid from '../DateInput/TouchMonthGrid.vue'
import { useTouchWeekdays } from '../DateInput/touchWeekdays.js'
import { useAstryxLocale, useComponentMessages } from '../locale/context.js'
import { calendarMessages } from '../locale/messages/calendar.js'
import { dateRangeInputMessages } from '../locale/messages/date-range-input.js'
import { useCompactDefinition } from '../Theme/compactDefinition.js'
import { formatCalendarMonthLabel } from '../utils/calendarFormat.js'
import { isExistingISODate, plainDateFromDate, plainDateFromISO, plainDateToDate, plainDateToISO } from '../utils/plainDate.js'
import DateRangePresets from './DateRangePresets.vue'
import { isPresetRangeAllowed } from './presetRules.js'
import { rangeDay } from './rangeDisplay.js'
import { sheetMonths } from './rangeMonthLayout.js'
import RangeMonthList from './RangeMonthList.vue'
import '../../styles/calendar.css'
import '../../styles/date-range-input.css'

/**
 * 粗指针下选日期范围的底部面板，以字段标签为标题。点一天标起点，再点一天结束这段草稿（按日期先后排好）；
 * 「应用」才把草稿写回字段并收起面板，不按「应用」关掉面板就丢掉草稿，字段保持原值。
 */

const props = withDefaults(defineProps<{
  /** 字段标签：面板的标题和无障碍名。 */
  label: string
  /** 字段现在的值。 */
  value: DateRange | null
  /** 字段禁用或忙碌：点日子、点预设和「应用」都不起作用。 */
  isCommitBlocked?: boolean
  /** 字段自己的禁用状态，预设跟弹层里一样显示成不可用。 */
  isDisabled?: boolean
  calendar: CalendarSystem
  min?: string
  max?: string
  dateConstraints?: ReadonlyArray<(date: Date) => boolean>
  minRangeSpan?: number
  maxRangeSpan?: number
  weekStartsOn?: WeekStartsOn
  presets?: readonly DateRangePreset[]
  /** 面板关上后焦点回到这里。 */
  finalFocus?: HTMLElement | null
}>(), {
  isCommitBlocked: false,
  isDisabled: false,
  minRangeSpan: 1,
  finalFocus: null,
})

const emit = defineEmits<{
  /** 「应用」提交的范围，和字段的值不同时才发。 */
  apply: [range: DateRange]
}>()

const isOpen = defineModel<boolean>('isOpen', { default: false })

/** 紧凑屏幕上面板的下一档高度，打开时在最高一档，可以往下拖到这一档。 */
const COMPACT_LOWER_STOP = '448px'

const locale = useAstryxLocale()
const messages = useComponentMessages({ calendar: calendarMessages, dateRangeInput: dateRangeInputMessages })
const compact = useCompactDefinition()
const isCompact = useMatchWhileRead(() => compact.value.query)
const weekdays = useTouchWeekdays(() => props.weekStartsOn)
const weekStart = computed(() => resolveWeekStart(props.weekStartsOn))

const root = useTemplateRef<HTMLElement>('root')
const header = useTemplateRef<HTMLElement>('header')
const list = useTemplateRef<InstanceType<typeof RangeMonthList>>('list')
const scroller = shallowRef<HTMLElement | null>(null)

/** 这一次打开里标着的起点。 */
const start = shallowRef<string | null>(null)
/** 两次点选或一个预设结束的草稿；`undefined` 表示还没有，草稿就是字段的值。 */
const draft = shallowRef<DateRange | null | undefined>(undefined)
const draftRange = computed(() => draft.value === undefined ? props.value : draft.value)
/** 画出来的范围：标着起点时只画起点。 */
const shownRange = computed(() => start.value == null ? draftRange.value : null)
const canApply = computed(() => shownRange.value != null && !props.isCommitBlocked)

/** 面板内容只在打开到退场结束之间挂着；每次打开重新挂，月份回到打开时该停的位置。 */
const isPresent = shallowRef(isOpen.value)
const opening = shallowRef(0)
const today = shallowRef(new Date())

watch(isOpen, (open) => {
  start.value = null
  draft.value = undefined
  if (open) {
    today.value = new Date()
    opening.value += 1
    isPresent.value = true
  }
}, { flush: 'sync' })

function onMotionComplete(motion: 'entering' | 'exiting'): void {
  if (motion === 'exiting' && !isOpen.value)
    isPresent.value = false
}

const layout = computed(() => sheetMonths({
  calendar: props.calendar,
  value: props.value,
  min: props.min,
  max: props.max,
  columns: isCompact.value ? 1 : 2,
  today: today.value,
}))

function isoDate(iso: string | undefined): Date | undefined {
  return iso != null && isExistingISODate(iso) ? plainDateToDate(plainDateFromISO(iso)) : undefined
}

const minDate = computed(() => isoDate(props.min))
const maxDate = computed(() => isoDate(props.max))

function isoOf(date: Date): string {
  return plainDateToISO(plainDateFromDate(date))
}

/** 标着起点时，和它组不成合法跨度的日子不能选。 */
function isOutsideSpan(date: Date): boolean {
  return isDayOutsideSpan(start.value, isoOf(date), props.minRangeSpan, props.maxRangeSpan)
}

function isRangeAllowed(range: DateRange): boolean {
  return isPresetRangeAllowed(range, props)
}

const announce = useAnnouncer()

function say(message: string): void {
  announce(message, 'polite', { within: root.value })
}

function nameOf(iso: string): string {
  return formatWeekdayDate(toCalendarDate(plainDateToDate(rangeDay(iso))), locale.value, props.calendar)
}

function onPick(date: Date): void {
  if (props.isCommitBlocked)
    return
  const day = isoOf(date)
  const previous = start.value
  const result = applyRangeClick(previous, day, props.minRangeSpan, props.maxRangeSpan)
  start.value = result.pending
  if (result.commit) {
    draft.value = result.commit
    say(messages.value.calendar.rangeComplete(nameOf(result.commit.start), nameOf(result.commit.end)))
  }
  else if (result.pending != null && result.pending !== previous) {
    say(messages.value.calendar.rangeStart(nameOf(day)))
  }
  else if (previous != null && result.pending == null) {
    say(messages.value.calendar.rangeCleared(nameOf(previous)))
  }
}

function onPreset(range: DateRange): void {
  if (props.isCommitBlocked)
    return
  start.value = null
  draft.value = range
  say(messages.value.calendar.rangeComplete(nameOf(range.start), nameOf(range.end)))
}

function onApply(): void {
  const range = shownRange.value
  if (!canApply.value || range == null)
    return
  if (!isSameRange(range, props.value))
    emit('apply', range)
  isOpen.value = false
}

// Escape 先放掉标着的起点，面板留着，和弹层日历一样；没有起点时交给面板去关。
function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || start.value == null)
    return
  event.preventDefault()
  event.stopPropagation()
  const previous = start.value
  start.value = null
  say(messages.value.calendar.rangeCleared(nameOf(previous)))
}

// 浏览器只在预设整个看不见时才把聚焦的预设滚进来；这里让露出一半的也完整回到内边距里面。
function revealPreset(event: FocusEvent): void {
  const target = event.target as HTMLElement | null
  if (target != null && target !== event.currentTarget)
    target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
}

// 竖排的月份在面板自己的滚动区里滚。
watch(root, (element) => {
  scroller.value = element?.closest<HTMLElement>('.astryx-bottom-sheet__body') ?? null
})

defineExpose({ showMonth: (row: number) => list.value?.showMonth(row) })
</script>

<template>
  <BottomSheet
    v-model:is-open="isOpen"
    :label="label"
    :height="isCompact ? 'tall' : 'hug'"
    :snap-points="isCompact ? [COMPACT_LOWER_STOP] : undefined"
    :padding="0"
    :final-focus-ref="finalFocus"
    @motion-complete="onMotionComplete"
  >
    <!-- eslint-disable-next-line vue-a11y/no-static-element-interactions -- 只接月份格子里冒上来的 Escape：先放掉标着的起点。 -->
    <div
      v-if="isPresent"
      ref="root"
      :key="opening"
      class="astryx-date-range-sheet"
      :data-compact="isCompact || undefined"
      @keydown="onKeydown"
    >
      <div ref="header" class="astryx-date-range-sheet-header">
        <h2 class="astryx-date-range-sheet-title">
          {{ label }}
        </h2>
        <div v-if="presets?.length" class="astryx-date-range-sheet-presets" @focusin="revealPreset">
          <DateRangePresets
            layout="row" :presets="presets" :current="shownRange" :is-disabled="isDisabled"
            :is-range-allowed="isRangeAllowed" @select="onPreset"
          />
        </div>
        <div v-if="isCompact" class="astryx-calendar-weekdays astryx-date-range-sheet-weekdays" aria-hidden="true">
          <div v-for="(name, index) in weekdays" :key="index" class="astryx-calendar-weekday">
            {{ name }}
          </div>
        </div>
      </div>
      <RangeMonthList
        ref="list"
        :calendar="calendar" :rows="layout.rows" :open-row="layout.openRow" :week-start="weekStart"
        :is-compact="isCompact" :scroller="scroller" :sticky-start="header"
      >
        <template #month="{ month, focusDate, onView }">
          <div class="astryx-date-range-sheet-month-title" aria-hidden="true">
            {{ formatCalendarMonthLabel(calendar, month, locale) }}
          </div>
          <TouchMonthGrid
            mode="range"
            :calendar="calendar" :month="month" :range="shownRange" :range-start="start"
            :min="minDate" :max="maxDate" :is-date-disabled="isOutsideSpan" :date-constraints="dateConstraints"
            :week-starts-on="weekStartsOn" :today="today" :focus-date="focusDate"
            :has-outside-days="false" :has-variable-row-count="isCompact"
            @pick="onPick" @update:view="onView"
          />
        </template>
      </RangeMonthList>
      <div class="astryx-date-range-sheet-footer">
        <Button
          variant="primary" width="100%" :label="messages.dateRangeInput.apply"
          :is-disabled="!canApply" @click="onApply"
        />
      </div>
    </div>
  </BottomSheet>
</template>
