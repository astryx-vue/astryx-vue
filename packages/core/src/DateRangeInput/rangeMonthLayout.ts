import type { MonthWindow } from '../DateInput/sheetMonths.js'
import type { CalendarMonth, CalendarSystem } from '../utils/calendarSystem.js'
import type { DateRange } from './types.js'
import { initialCalendarFocus } from '../Calendar/calendarDate.js'
import { createMonthRows } from '../DateInput/monthRows.js'
import { isMonthAfter, isMonthBefore, reachableMonths } from '../DateInput/sheetMonths.js'
import { calendarMonthOf } from '../utils/calendarSystem.js'
import { isExistingISODate, plainDateFromISO, plainDateToDate } from '../utils/plainDate.js'
import { rangeDay } from './rangeDisplay.js'

/**
 * 日期范围底部面板的月份怎么排：打开时停在哪个月、能滚到哪些月，以及竖排时每个月从哪儿开始。
 * 都是纯函数，不用排版引擎就能测。
 */

export interface SheetMonthsOptions {
  calendar: CalendarSystem
  value: DateRange | null
  min?: string
  max?: string
  /** 一屏同时摆几个月：紧凑屏幕竖排一个，否则并排两个。 */
  columns: 1 | 2
  today: Date
}

export interface SheetMonths {
  /** 第 0 排是能滚到的第一个月。 */
  rows: ReturnType<typeof createMonthRows>
  /** 打开时停在滚动区顶上（竖排）或第一列（并排）的那一排。 */
  openRow: number
}

function isoDate(iso: string | undefined): Date | undefined {
  return iso != null && isExistingISODate(iso) ? plainDateToDate(plainDateFromISO(iso)) : undefined
}

/**
 * 面板的月份。打开的月份和弹层日历同样个数的月份时一样：范围起点所在的月，否则是收进
 * `min`、`max` 的今天所在的月，并往前挪到显示的月份没有整个落在 `max` 之后。
 * 月份从 `min` 所在的月排到 `max` 所在的月，打开的月份在外面时再延伸到它；没有界限的一头
 * 从打开的月份起排五十年。并排时最后一个月不会进第一列。
 */
export function sheetMonths(options: SheetMonthsOptions): SheetMonths {
  const { calendar, columns } = options
  const min = isoDate(options.min)
  const max = isoDate(options.max)
  const selected = options.value != null && isExistingISODate(options.value.start) && isExistingISODate(options.value.end)
    ? plainDateToDate(rangeDay(options.value.start))
    : undefined
  const opening = initialCalendarFocus({
    calendar,
    selected,
    min,
    max,
    numberOfMonths: columns,
    today: options.today,
  })
  const openMonth = calendarMonthOf(calendar, { year: opening.year, month: opening.month, day: opening.day })
  const reach = reachableMonths(calendar, min, max, plainDateToDate(openMonth.start))
  const window: MonthWindow = {
    min: isMonthBefore(openMonth, reach.min) ? openMonth : reach.min,
    max: isMonthAfter(openMonth, reach.max) ? openMonth : reach.max,
  }
  const rows = createMonthRows(calendar, window)
  const lastFirstColumn = Math.max(0, rows.count - columns)
  return { rows, openRow: Math.min(rows.rowOf(openMonth), lastFirstColumn) }
}

/** 这个月从一周的第 `weekStart` 天排起，不画相邻月份的日子时要几行周。 */
export function monthWeekCount(month: CalendarMonth, weekStart: number): number {
  const first = new Date(0)
  first.setUTCFullYear(month.start.year, month.start.month - 1, month.start.day)
  const offset = (first.getUTCDay() - weekStart + 7) % 7
  return Math.ceil((month.length + offset) / 7)
}

/**
 * 竖排时每个月的起点（像素），最后一项是整列的高度。一个月是它的标题，
 * 加上它需要的周数，每周一样高。
 */
export function monthOffsets(weekCounts: readonly number[], titleSize: number, weekSize: number): number[] {
  const offsets = Array.from<number>({ length: weekCounts.length + 1 }).fill(0)
  for (let month = 0; month < weekCounts.length; month += 1)
    offsets[month + 1] = offsets[month]! + titleSize + weekCounts[month]! * weekSize
  return offsets
}

/** 偏移 `offset` 落在第几个月，超出两头时取首尾。 */
export function monthAtOffset(offsets: readonly number[], offset: number): number {
  let low = 0
  let high = offsets.length - 2
  while (low < high) {
    const middle = (low + high + 1) >> 1
    if (offsets[middle]! <= offset)
      low = middle
    else
      high = middle - 1
  }
  return Math.max(0, low)
}

/**
 * 要挂着的月份：看得见的 `first` 到 `last` 两边各多挂 `overscan` 个，
 * 再加上 `keep`（键盘焦点所在的月份，滚出视野也留着，焦点不会丢）。从小到大排。
 */
export function mountedMonths(first: number, last: number, count: number, overscan: number, keep: number | null): number[] {
  const rows: number[] = []
  for (let row = Math.max(0, first - overscan); row <= Math.min(count - 1, last + overscan); row += 1)
    rows.push(row)
  if (keep != null && keep >= 0 && keep < count && !rows.includes(keep)) {
    rows.push(keep)
    rows.sort((a, b) => a - b)
  }
  return rows
}
