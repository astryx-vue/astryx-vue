import { isMissingValue } from './utils.js'

/** 一种 BCP 47 语言标签，例如 `'en-US'`、`'de-DE'`。 */
export type ChartLocale = string

type PresentValue = NonNullable<unknown>
type NumberValue = number | bigint | object
type MissingNumber = null | undefined | boolean

/** 每个语言只建一次格式化器，之后复用。 */
function byLocale<T>(create: (locale: ChartLocale | undefined) => T): (locale: ChartLocale | undefined) => T {
  const cache = new Map<ChartLocale | undefined, T>()
  return (locale) => {
    let value = cache.get(locale)
    if (value === undefined) {
      value = create(locale)
      cache.set(locale, value)
    }
    return value
  }
}

const getCompactFormat = byLocale(locale => new Intl.NumberFormat(locale, {
  notation: 'compact',
  maximumFractionDigits: 1,
}))

const getStandardFormat = byLocale(locale => new Intl.NumberFormat(locale))

const getPercentFormat = byLocale(locale => new Intl.NumberFormat(locale, {
  style: 'percent',
  maximumFractionDigits: 1,
}))

/** 负值舍入成零时不保留负号，避免只改变选项而丢掉旧运行环境支持。 */
function formatWithoutNegativeZero(format: Intl.NumberFormat, value: number): string {
  const text = format.format(value)
  if ((value < 0 || Object.is(value, -0)) && text === format.format(-0))
    return format.format(0)
  return text
}

/** 日期格式化器按「语言 + 历法」缓存。 */
function byLocaleAndCalendar(options: Intl.DateTimeFormatOptions): (locale: ChartLocale | undefined, calendar: string) => Intl.DateTimeFormat {
  const cache = new Map<string, Intl.DateTimeFormat>()
  return (locale, calendar) => {
    const key = `${locale ?? ''}\u0000${calendar}`
    let value = cache.get(key)
    if (value === undefined) {
      value = new Intl.DateTimeFormat(locale, { ...options, calendar })
      cache.set(key, value)
    }
    return value
  }
}

const getShortDateFormat = byLocaleAndCalendar({ month: 'short', day: 'numeric' })
const getMonthYearFormat = byLocaleAndCalendar({ month: 'short', year: 'numeric' })
const getListFormat = byLocale(locale => new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }))

/** 按语言把几个词连成「甲、乙和丙」这样的并列短语。 */
export function formatList(values: readonly string[], locale: ChartLocale): string {
  return getListFormat(locale).format(values)
}

/** 时间轴刻度格式传给 `Intl.DateTimeFormat` 的字段子集。 */
export type DateTimeFields = Pick<
  Intl.DateTimeFormatOptions,
  | 'calendar'
  | 'timeZone'
  | 'year'
  | 'month'
  | 'day'
  | 'era'
  | 'hour'
  | 'minute'
  | 'second'
  | 'fractionalSecondDigits'
  | 'timeZoneName'
>

/** 返回当前运行环境本地时区的 IANA 名称。 */
export function localTimeZoneName(locale: ChartLocale): string {
  return new Intl.DateTimeFormat(locale).resolvedOptions().timeZone
}

/**
 * 缩写数字：`1200` → 「1.2K」，`1500000` → 「1.5M」。
 * `null`、`undefined`、布尔值和空白字符串返回 `undefined`；其他读不成有限数的值原样返回。
 */
export function compactNumber(value: NumberValue, locale: ChartLocale): string
export function compactNumber(value: MissingNumber, locale: ChartLocale): undefined
export function compactNumber(value: unknown, locale: ChartLocale): string | undefined
export function compactNumber(value: unknown, locale: ChartLocale): string | undefined {
  if (isMissingValue(value))
    return undefined
  const n = Number(value)
  if (!Number.isFinite(n))
    return String(value)
  return formatWithoutNegativeZero(getCompactFormat(locale), n)
}

type FullNumberOptions = Pick<Intl.NumberFormatOptions, 'minimumFractionDigits' | 'maximumFractionDigits'>

function fullNumberFormats(options: FullNumberOptions): (locale: ChartLocale | undefined) => Intl.NumberFormat {
  const { minimumFractionDigits, maximumFractionDigits } = options
  const getFormat = byLocale(locale => new Intl.NumberFormat(locale, { minimumFractionDigits, maximumFractionDigits }))
  // 小数位校验与语言无关，在工厂调用时就暴露非法选项。
  getFormat('en')
  return getFormat
}

/**
 * 创建完整数字格式化函数，按语言分组且不缩写。默认最多三位小数，
 * 可用 `minimumFractionDigits`、`maximumFractionDigits` 调整。
 */
export function fullNumber(options: FullNumberOptions = {}): {
  (value: NumberValue, locale: ChartLocale): string
  (value: MissingNumber, locale: ChartLocale): undefined
  (value: unknown, locale: ChartLocale): string | undefined
} {
  const getFormat = fullNumberFormats(options)
  function format(value: NumberValue, locale: ChartLocale): string
  function format(value: MissingNumber, locale: ChartLocale): undefined
  function format(value: unknown, locale: ChartLocale): string | undefined
  function format(value: unknown, locale: ChartLocale): string | undefined {
    if (isMissingValue(value))
      return undefined
    // `Intl` 遇到 `undefined` 会改用宿主语言，所以没给语言时直接报错。
    if (locale === undefined)
      throw new TypeError('A fullNumber() format needs a locale.')
    const n = Number(value)
    if (!Number.isFinite(n))
      return String(value)
    return formatWithoutNegativeZero(getFormat(locale), n)
  }
  return format
}

type CurrencyOptions = {
  compact?: boolean
  minimumFractionDigits?: never
  maximumFractionDigits?: never
} | ({ compact: false } & FullNumberOptions)

/**
 * 创建货币格式化函数。第二个参数仍可传语言；也可传 `{ compact: false }`
 * 关闭缩写，此时可指定小数位。工厂语言优先于格式化时传入的语言。
 */
export function currency(symbol = '$', localeOrOptions?: ChartLocale | CurrencyOptions): {
  (value: NumberValue, callLocale?: ChartLocale): string
  (value: MissingNumber, callLocale?: ChartLocale): undefined
  (value: unknown, callLocale?: ChartLocale): string | undefined
} {
  const locale = typeof localeOrOptions === 'string' ? localeOrOptions : undefined
  const options = typeof localeOrOptions === 'object' && localeOrOptions !== null ? localeOrOptions : undefined
  const getFullFormat = options?.compact === false ? fullNumberFormats(options) : undefined

  function format(value: NumberValue, callLocale?: ChartLocale): string
  function format(value: MissingNumber, callLocale?: ChartLocale): undefined
  function format(value: unknown, callLocale?: ChartLocale): string | undefined
  function format(value: unknown, callLocale?: ChartLocale): string | undefined {
    if (isMissingValue(value))
      return undefined
    const n = Number(value)
    if (!Number.isFinite(n))
      return String(value)
    const resolvedLocale = locale ?? callLocale
    const abs = Math.abs(n)
    const bodyFormat = getFullFormat
      ? getFullFormat(resolvedLocale)
      : abs >= 1000 ? getCompactFormat(resolvedLocale) : getStandardFormat(resolvedLocale)
    const body = bodyFormat.format(abs)
    const sign = n < 0 && body !== bodyFormat.format(0) ? '-' : ''
    return `${sign}${symbol}${body}`
  }
  return format
}

/** 百分比格式化：`0.45` → 「45%」；空白字符串和布尔值按无数据处理。 */
export function percent(value: NumberValue, locale: ChartLocale): string
export function percent(value: MissingNumber, locale: ChartLocale): undefined
export function percent(value: unknown, locale: ChartLocale): string | undefined
export function percent(value: unknown, locale: ChartLocale): string | undefined {
  if (isMissingValue(value))
    return undefined
  const n = Number(value)
  if (!Number.isFinite(n))
    return String(value)
  return formatWithoutNegativeZero(getPercentFormat(locale), n)
}

/**
 * 把值转成 Date。只有年月日的字符串按本地零点构造，避免负时区里日期退一天；
 * 越界日期和读不出的值转成无效 Date，由调用方原样返回原值。
 */
function toDate(value: unknown): Date {
  if (value instanceof Date)
    return value
  if (typeof value === 'number')
    return new Date(value)
  if (typeof value === 'string') {
    const s = value.trim()
    if (s === '')
      return new Date(Number.NaN)
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
    if (dateOnly) {
      const year = Number(dateOnly[1])
      const month = Number(dateOnly[2])
      const day = Number(dateOnly[3])
      const local = new Date(year, month - 1, day)
      if (local.getFullYear() !== year || local.getMonth() !== month - 1 || local.getDate() !== day)
        return new Date(Number.NaN)
      return local
    }
    const asNumber = Number(s)
    return new Date(Number.isFinite(asNumber) ? asNumber : s)
  }
  return new Date(Number.NaN)
}

/** 短日期，例如「Jan 5」。默认格里高利历。 */
export function shortDate(value: PresentValue, locale: ChartLocale, calendar?: string): string
export function shortDate(value: null | undefined, locale: ChartLocale, calendar?: string): undefined
export function shortDate(value: unknown, locale: ChartLocale, calendar?: string): string | undefined
export function shortDate(value: unknown, locale: ChartLocale, calendar = 'gregory'): string | undefined {
  if (value == null)
    return undefined
  const d = toDate(value)
  if (Number.isNaN(d.getTime()))
    return String(value)
  return getShortDateFormat(locale, calendar).format(d)
}

/** 年月，例如「Jan 2024」。默认格里高利历。 */
export function monthYear(value: PresentValue, locale: ChartLocale, calendar?: string): string
export function monthYear(value: null | undefined, locale: ChartLocale, calendar?: string): undefined
export function monthYear(value: unknown, locale: ChartLocale, calendar?: string): string | undefined
export function monthYear(value: unknown, locale: ChartLocale, calendar = 'gregory'): string | undefined {
  if (value == null)
    return undefined
  const d = toDate(value)
  if (Number.isNaN(d.getTime()))
    return String(value)
  return getMonthYearFormat(locale, calendar).format(d)
}
