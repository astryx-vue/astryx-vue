import type { CalendarSystem } from '../utils/calendarSystem.js'
import type { TimestampFormat } from './types.js'
import { getLocaleDirection } from '../InternationalizationProvider/direction.js'
import { labelCalendar } from '../utils/calendarFormat.js'

export type InstantFormat
  = | 'date'
    | 'date_long'
    | 'date_weekday'
    | 'date_time'
    | 'time'
    | 'system_date'
    | 'system_date_time'
    | 'system_time'
    | 'unix_seconds'
    | 'full'

export interface FormatInstantOptions {
  timeZone?: string
  isTimezoneShown?: boolean
  timeZoneNameStyle?: 'short' | 'long'
  /**
   * 带日期的格式按哪种历法写日期，默认公历。`time` 没有日期；`system_*` 和 `unix_seconds`
   * 在任何历法下都写公历 ISO 或纯数字。
   */
  calendar?: CalendarSystem
}

const DATE_SHORT: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }
const DATE_LONG: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }
const DATE_WEEKDAY: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
const TIME: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' }
const DATE_TIME: Intl.DateTimeFormatOptions = { ...DATE_SHORT, ...TIME }
const FULL: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  timeZoneName: 'short',
}

const pinnedFormatters = new Map<string, Intl.DateTimeFormat>()

/**
 * 写明了时区的格式器按语言和选项留着，再次渲染不重新构造。没写时区的每次现构造，
 * 这样宿主的时区变了也跟得上。
 */
export function dateTimeFormatFor(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  if (options.timeZone == null)
    return new Intl.DateTimeFormat(locale, options)
  const key = `${locale}\u0000${JSON.stringify(options)}`
  let formatter = pinnedFormatters.get(key)
  if (formatter == null) {
    formatter = new Intl.DateTimeFormat(locale, options)
    pinnedFormatters.set(key, formatter)
  }
  return formatter
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

interface WallClock {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

function wallClock(date: Date, timeZone: string | undefined): WallClock {
  if (timeZone == null) {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
    }
  }
  const parts = dateTimeFormatFor('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date)
  const read = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find(part => part.type === type)?.value ?? 0)
  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour'),
    minute: read('minute'),
    second: read('second'),
  }
}

/**
 * 每种时间格式文字的书写方向：`system_*` 和 `unix_seconds` 是跨语言标识符，始终从左到右；
 * 其余由语言格式化的文字取该语言的方向，避免在相反方向的页面上顺序错乱。
 */
export function textDirection(format: TimestampFormat | InstantFormat, locale: string): 'ltr' | 'rtl' {
  return format.startsWith('system_') || format === 'unix_seconds'
    ? 'ltr'
    : getLocaleDirection(locale)
}

export function formatInstant(
  date: Date,
  format: InstantFormat,
  locale: string,
  { timeZone, isTimezoneShown = false, timeZoneNameStyle = 'short', calendar: system = 'gregory' }: FormatInstantOptions = {},
): string {
  const zone = timeZone == null ? {} : { timeZone }
  const zoneName = isTimezoneShown ? { timeZoneName: 'short' as const } : {}
  const calendar = labelCalendar(system)

  switch (format) {
    case 'full':
      return dateTimeFormatFor(locale, {
        ...FULL,
        timeZoneName: timeZoneNameStyle,
        ...zone,
        calendar,
      }).format(date)
    case 'date':
      return dateTimeFormatFor(locale, { ...DATE_SHORT, ...zone, calendar }).format(date)
    case 'date_long':
      return dateTimeFormatFor(locale, { ...DATE_LONG, ...zone, calendar }).format(date)
    case 'date_weekday':
      return dateTimeFormatFor(locale, { ...DATE_WEEKDAY, ...zone, calendar }).format(date)
    case 'date_time':
      return dateTimeFormatFor(locale, { ...DATE_TIME, ...zoneName, ...zone, calendar }).format(date)
    case 'time':
      return dateTimeFormatFor(locale, { ...TIME, ...zoneName, ...zone }).format(date)
    case 'system_date': {
      const clock = wallClock(date, timeZone)
      return `${clock.year}-${pad(clock.month)}-${pad(clock.day)}`
    }
    case 'system_date_time': {
      const clock = wallClock(date, timeZone)
      return `${clock.year}-${pad(clock.month)}-${pad(clock.day)} ${pad(clock.hour)}:${pad(clock.minute)}:${pad(clock.second)}`
    }
    case 'system_time': {
      const clock = wallClock(date, timeZone)
      return `${pad(clock.hour)}:${pad(clock.minute)}:${pad(clock.second)}`
    }
    case 'unix_seconds':
      return String(Math.floor(date.getTime() / 1000))
  }
}
