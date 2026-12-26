import { plainDateDiffDays, plainDateDiffMonths, plainDateFromDate } from '../utils/plainDate.js'

const MINUTE = 60
const HOUR = 3600
const DAY = 86400
const FUTURE_SKEW_TOLERANCE = 30

type RelativeTimeStyle = 'long' | 'narrow'
type RelativeTimeUnit = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year'

const formatters = new Map<string, Intl.RelativeTimeFormat>()

function formatter(locale: string, style: RelativeTimeStyle, numeric: Intl.RelativeTimeFormatNumeric): Intl.RelativeTimeFormat {
  const key = JSON.stringify([locale, style, numeric])
  let value = formatters.get(key)
  if (value == null) {
    value = new Intl.RelativeTimeFormat(locale, { numeric, style })
    formatters.set(key, value)
  }
  return value
}

export function formatRelativeTime(date: Date, now: Date, locale: string, style: RelativeTimeStyle): string {
  const diffSeconds = Math.round((now.getTime() - date.getTime()) / 1000)
  const absDiff = Math.abs(diffSeconds)

  if (absDiff < 10 || (diffSeconds < 0 && absDiff <= FUTURE_SKEW_TOLERANCE))
    return formatter(locale, style, 'auto').format(0, 'second')

  let count: number
  let unit: RelativeTimeUnit
  if (absDiff < MINUTE) {
    count = absDiff
    unit = 'second'
  }
  else if (absDiff < HOUR) {
    count = Math.floor(absDiff / MINUTE)
    unit = 'minute'
  }
  else if (absDiff < DAY) {
    count = Math.floor(absDiff / HOUR)
    unit = 'hour'
  }
  else {
    // 月与年按两个本地自然日之间相差的整月数计算：不足 1 个整月按天读，满 12 个整月按年读。
    const months = Math.abs(plainDateDiffMonths(plainDateFromDate(date), plainDateFromDate(now)))
    if (months >= 12) {
      count = Math.floor(months / 12)
      unit = 'year'
    }
    else if (months >= 1) {
      count = months
      unit = 'month'
    }
    else {
      count = Math.floor(absDiff / DAY)
      unit = 'day'
    }
  }

  let value = diffSeconds < 0 ? count : -count
  // 过去的天数在两种样式下都按本地自然日差计算（而非 24 小时整块）。在 25 小时的夏令时日里，
  // 同一天更早的时刻可能超过 24 小时，仍保持按小时显示。
  if (unit === 'day' && value < 0) {
    const calendarDays = plainDateDiffDays(plainDateFromDate(date), plainDateFromDate(now))
    if (calendarDays < 1) {
      unit = 'hour'
      value = -Math.floor(absDiff / HOUR)
    }
    else {
      value = -calendarDays
    }
  }
  const numeric = style === 'long' && unit === 'day' && value === -1 ? 'auto' : 'always'
  return formatter(locale, style, numeric).format(value, unit)
}
