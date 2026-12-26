import type { CalendarSystem } from '@astryx-vue/core'
import type { DateTimeFields } from './formatters.js'
import type { TimeStep, TimeZoneID } from './timeScale.js'
import { localTimeZoneName } from './formatters.js'
import { wallTime } from './timeScale.js'

/** 单次规划中已格式化的文本缓存，按时刻与字段组合索引。 */
export interface TextReuse {
  readonly timeZone: string
  readonly texts: Map<string, string>
}

const dateTimeFormatCache = new Map<string, Intl.DateTimeFormat>()

/** 缓存 `Intl.DateTimeFormat`，替代对 core 内部 calendar-system 入口的依赖。 */
function dateTimeFormatFor(locale: string, options: DateTimeFields): Intl.DateTimeFormat {
  const key = JSON.stringify([
    locale,
    options.calendar ?? '',
    options.timeZone ?? '',
    options.year ?? '',
    options.month ?? '',
    options.day ?? '',
    options.era ?? '',
    options.hour ?? '',
    options.minute ?? '',
    options.second ?? '',
    options.fractionalSecondDigits ?? '',
    options.timeZoneName ?? '',
  ])
  let formatter = dateTimeFormatCache.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options)
    dateTimeFormatCache.set(key, formatter)
  }
  return formatter
}

/** 步长标签展示的最细字段等级：0 年、1 月、2 日、3 分、4 秒、5 毫秒。 */
const GRANULARITY: Record<TimeStep['unit'], number> = {
  year: 0,
  month: 1,
  week: 2,
  day: 2,
  hour: 3,
  minute: 3,
  second: 4,
  millisecond: 5,
}

interface FieldSet {
  year: boolean
  month: boolean
  day: boolean
  time: boolean
  era: boolean
  offset: boolean
}

function fieldsFor(
  fields: FieldSet,
  granularity: number,
  timeZone: string,
  calendar: CalendarSystem,
): DateTimeFields {
  // ISO 8601 日期模式与格里高利历一致，周数不影响刻度文本。
  const options: DateTimeFields = {
    calendar: calendar === 'iso8601' ? 'gregory' : calendar,
    timeZone,
  }
  if (fields.year)
    options.year = 'numeric'
  if (fields.month)
    options.month = 'short'
  if (fields.day)
    options.day = 'numeric'
  if (fields.era)
    options.era = 'short'
  if (fields.time) {
    options.hour = 'numeric'
    options.minute = '2-digit'
    if (granularity >= 4)
      options.second = '2-digit'
    if (granularity === 5)
      options.fractionalSecondDigits = 3
  }
  if (fields.offset)
    options.timeZoneName = 'shortOffset'
  return options
}

/** 返回时刻在指定时区下的公历年份、天序和墙上时间（毫秒）。 */
function wallDate(instant: number, zone: TimeZoneID): { year: number, day: number, wall: number } {
  const wall = wallTime(instant, zone)
  const date = new Date(instant)
  return {
    year: zone === 'UTC' ? date.getUTCFullYear() : date.getFullYear(),
    day: Math.floor(wall / 86_400_000),
    wall,
  }
}

/**
 * 生成保留刻度的默认日期文本，保持输入顺序；上下文（年份/日期变化）按升序时间判断。
 */
export function defaultTimeTickTexts(
  instants: readonly number[],
  step: TimeStep,
  zone: TimeZoneID,
  locale: string,
  calendar: CalendarSystem,
  reuse?: TextReuse,
): string[] {
  const granularity = GRANULARITY[step.unit]
  // 显式解析本地时区名，避免运行时时区变化后复用过期的格式化器。
  const timeZone = reuse?.timeZone ?? (zone === 'UTC' ? 'UTC' : localTimeZoneName(locale))
  const order = instants
    .map((instant, index) => ({ instant, index }))
    .sort((a, b) => a.instant - b.instant)
  const dates = order.map(({ instant }) => wallDate(instant, zone))
  const gregorian = calendar === 'gregory'
  const showsTime = granularity >= 3
  const era = gregorian && dates.some(date => date.year < 1)
  const repeatedWalls = new Set<number>()
  const firstInstantAtWall = new Map<number, number>()
  order.forEach(({ instant }, i) => {
    const wall = dates[i]!.wall
    const first = firstInstantAtWall.get(wall)
    if (first === undefined)
      firstInstantAtWall.set(wall, instant)
    else if (first !== instant)
      repeatedWalls.add(wall)
  })

  const texts: string[] = Array.from({ length: instants.length })
  order.forEach(({ instant, index }, i) => {
    const date = dates[i]!
    const previous = i > 0 ? dates[i - 1] : undefined
    const fields: FieldSet = {
      year: granularity === 0,
      month: granularity === 1 || granularity === 2,
      day: granularity === 2,
      time: showsTime,
      era: false,
      offset: repeatedWalls.has(date.wall),
    }
    if (!gregorian) {
      fields.year = true
      fields.month = true
      fields.day = true
    }
    else if (granularity > 0) {
      const yearChanges = previous === undefined || previous.year !== date.year
      if (yearChanges)
        fields.year = true
      if (showsTime && (previous === undefined || previous.day !== date.day)) {
        fields.month = true
        fields.day = true
      }
    }
    fields.era = era && fields.year
    const key = `${instant}|${+fields.year}${+fields.month}${+fields.day}${+fields.era}${+fields.offset}`
    let text = reuse?.texts.get(key)
    if (text === undefined) {
      text = dateTimeFormatFor(
        locale,
        fieldsFor(fields, granularity, timeZone, calendar),
      ).format(instant)
      reuse?.texts.set(key, text)
    }
    texts[index] = text
  })
  return texts
}
