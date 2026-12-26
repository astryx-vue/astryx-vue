import type { TimeStep, TimeTicks, TimeZoneID } from './timeSteps.js'
import type { ChartScale } from './types.js'
import {
  chooseTimeStep,
  coarserSteps,
  DATE_RANGE_LIMIT,
  DAY,
  HOUR,
  MINUTE,
  SECOND,
  SINGLE_INSTANT_PAD,
  stepDuration,
  UNIT_DURATION,
} from './timeSteps.js'
import { continuousXValue } from './utils.js'

export {
  chooseTimeStep,
  coarserSteps,
  DATE_RANGE_LIMIT,
  stepDuration,
}
export type { TimeStep, TimeTicks, TimeUnit, TimeZoneID } from './timeSteps.js'

/** 判断毫秒时间戳是否落在 JavaScript `Date` 可表示范围内。 */
export function isInDateRange(ms: number): boolean {
  return Number.isFinite(ms) && Math.abs(ms) <= DATE_RANGE_LIMIT
}

/**
 * 将原始 x 值转为时间轴使用的纪元毫秒数；超出 `Date` 范围或无法转换时返回 NaN。
 * 转换错误（如 `Symbol`）会照常抛出。
 */
export function timeInstant(raw: unknown): number {
  const value = continuousXValue(raw)
  return isInDateRange(value) ? value : Number.NaN
}

/**
 * 规整刻度数请求：负数或非有限值回退为 5，小数向下取整，大于 1000 时截断为 1000。
 */
export function sanitizeTickCount(count: number): number {
  return Number.isFinite(count) && count >= 0
    ? Math.min(Math.floor(count), 1000)
    : 5
}

/**
 * 解析时间轴域：有效的显式域原样使用；否则取定位点与提示点范围，
 * 单点向两侧各扩 12 小时，无点返回 `null`。
 */
export function resolveTimeDomain(
  explicit: readonly [number, number] | undefined,
  instants: Iterable<number>,
  hints: Iterable<number> = [],
): [number, number] | null {
  if (explicit && isInDateRange(explicit[0]) && isInDateRange(explicit[1]))
    return [explicit[0], explicit[1]]
  let lo = Number.POSITIVE_INFINITY
  let hi = Number.NEGATIVE_INFINITY
  const include = (value: number): void => {
    if (isInDateRange(value)) {
      lo = Math.min(lo, value)
      hi = Math.max(hi, value)
    }
  }
  for (const value of instants)
    include(value)
  for (const value of hints)
    include(value)
  if (lo > hi)
    return null
  if (lo === hi) {
    return [
      Math.max(-DATE_RANGE_LIMIT, lo - SINGLE_INSTANT_PAD),
      Math.min(DATE_RANGE_LIMIT, hi + SINGLE_INSTANT_PAD),
    ]
  }
  return [lo, hi]
}

// ─── 墙上时间计算 ──────────────────────────────────────────────────────────
// 日历边界计算统一在「墙上时间」整数毫秒上完成，避免靠近 Date 上下限时溢出。

/** 返回公历日期（`month` 为 1–12）距 Unix 纪元的天数。 */
function daysFromCivil(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year
  const era = Math.floor(y / 400)
  const yearOfEra = y - era * 400
  const dayOfYear = Math.floor((153 * ((month + 9) % 12) + 2) / 5) + day - 1
  const dayOfEra
    = yearOfEra * 365
      + Math.floor(yearOfEra / 4)
      - Math.floor(yearOfEra / 100)
      + dayOfYear
  return era * 146_097 + dayOfEra - 719_468
}

/** 将距 Unix 纪元的天数还原为公历年月日。 */
function civilFromDays(days: number): {
  year: number
  month: number
  day: number
} {
  const z = days + 719_468
  const era = Math.floor(z / 146_097)
  const dayOfEra = z - era * 146_097
  const yearOfEra = Math.floor(
    (dayOfEra
      - Math.floor(dayOfEra / 1460)
      + Math.floor(dayOfEra / 36_524)
      - Math.floor(dayOfEra / 146_096))
    / 365,
  )
  const dayOfYear
    = dayOfEra
      - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100))
  const shifted = Math.floor((5 * dayOfYear + 2) / 153)
  const day = dayOfYear - Math.floor((153 * shifted + 2) / 5) + 1
  const month = shifted < 10 ? shifted + 3 : shifted - 9
  return { year: yearOfEra + era * 400 + (month <= 2 ? 1 : 0), month, day }
}

/** 返回 `instant` 在 `zone` 时区下的墙上时间毫秒表示。 */
export function wallTime(instant: number, zone: TimeZoneID): number {
  if (zone === 'UTC')
    return instant
  const date = new Date(instant)
  return (
    daysFromCivil(date.getFullYear(), date.getMonth() + 1, date.getDate()) * DAY
    + date.getHours() * HOUR
    + date.getMinutes() * MINUTE
    + date.getSeconds() * SECOND
    + date.getMilliseconds()
  )
}

/** 返回 `instant` 处 `zone` 墙上时间相对 UTC 的偏移（毫秒）。 */
function offsetAt(instant: number, zone: TimeZoneID): number {
  const whole = Math.floor(instant)
  return wallTime(whole, zone) - whole
}

/** 返回墙上时间 `wall` 及之后第一个落在 `step` 边界上的墙上时间。 */
function nextBoundary(step: TimeStep, wall: number): number {
  if (!Number.isFinite(wall))
    return Number.NaN
  const { unit, count } = step
  if (unit === 'year') {
    let { year } = civilFromDays(Math.floor(wall / DAY))
    if (daysFromCivil(year, 1, 1) * DAY < wall)
      year++
    return daysFromCivil(Math.ceil(year / count) * count, 1, 1) * DAY
  }
  if (unit === 'month') {
    const { year, month } = civilFromDays(Math.floor(wall / DAY))
    // 从 0 年 1 月起计月，确保多月步长始终对齐 1 月。
    let index = year * 12 + month - 1
    if (daysFromCivil(year, month, 1) * DAY < wall)
      index++
    index = Math.ceil(index / count) * count
    const boundaryYear = Math.floor(index / 12)
    return daysFromCivil(boundaryYear, index - boundaryYear * 12 + 1, 1) * DAY
  }
  if (unit === 'day' || unit === 'week') {
    let days = Math.ceil(wall / DAY)
    for (;;) {
      if (unit === 'week') {
        // 纪元首日为周四，周一对应的 weekday 为 1。
        const weekday = (((days + 4) % 7) + 7) % 7
        return (days + ((8 - weekday) % 7)) * DAY
      }
      if ((civilFromDays(days).day - 1) % count === 0)
        return days * DAY
      days++
    }
  }
  const size = UNIT_DURATION[unit] * count
  return Math.ceil(wall / size) * size
}

/** 通过整毫秒二分查找 `(from, to]` 内首个偏移不再等于 `offset` 的时刻。 */
function transitionAfter(
  from: number,
  to: number,
  offset: number,
  zone: TimeZoneID,
): number {
  let before = Math.floor(from)
  let after = Math.ceil(to)
  while (after - before > 1) {
    const middle = Math.floor((before + after) / 2)
    if (offsetAt(middle, zone) === offset)
      before = middle
    else
      after = middle
  }
  return after
}

/**
 * 判断 `instant` 是否落在 `zone` 下 `step` 的边界上；
 * 若夏令时跳变恰好跨过边界，跳变后的首个时刻也视为落在边界。
 */
export function isOnStepBoundary(
  instant: number,
  step: TimeStep,
  zone: TimeZoneID,
): boolean {
  const wall = wallTime(instant, zone)
  if (nextBoundary(step, wall) === wall)
    return true
  if (zone === 'UTC' || !Number.isInteger(instant))
    return false
  const before = offsetAt(instant - 1, zone)
  const after = wall - instant
  return after > before && nextBoundary(step, instant + before) < wall
}

/**
 * 升序生成 `[lo, hi]` 区间内在 `zone` 下落在 `step` 边界上的全部时刻。
 * 遇到夏令时跳空则落在跳变后的首个时刻，遇到重复时刻则分别输出。
 */
export function stepInstants(
  step: TimeStep,
  lo: number,
  hi: number,
  zone: TimeZoneID,
): number[] {
  const out: number[] = []
  const push = (instant: number): void => {
    if (instant !== out[out.length - 1])
      out.push(instant)
  }
  let from = lo
  let offset = offsetAt(lo, zone)
  let wall = nextBoundary(step, lo + offset)
  for (;;) {
    const candidate = wall - offset
    if (!Number.isFinite(candidate))
      return out
    const limit = Math.min(candidate, hi)
    if (zone !== 'UTC' && offsetAt(limit, zone) !== offset) {
      const transition = transitionAfter(from, limit, offset, zone)
      if (transition > hi)
        return out
      const next = offsetAt(transition, zone)
      if (next > offset && wall < transition + next)
        push(transition)
      from = transition
      offset = next
      wall = nextBoundary(step, transition + offset)
      continue
    }
    if (candidate > hi)
      return out
    push(candidate)
    from = candidate
    wall = nextBoundary(step, wall + 1)
  }
}

/**
 * 按域顺序生成时间轴刻度时刻；降序域输出倒序。
 * 等值域在值为整数毫秒且刻度数大于 0 时返回单刻度。
 */
export function generateTimeTicks(
  domain: readonly [number, number] | null,
  zone: TimeZoneID,
  tickCount: number,
): TimeTicks {
  const count = sanitizeTickCount(tickCount)
  if (domain == null || count === 0)
    return { step: null, instants: [] }
  const [d0, d1] = domain
  if (d0 === d1) {
    return Number.isInteger(d0) && isInDateRange(d0)
      ? { step: { unit: 'millisecond', count: 1 }, instants: [d0] }
      : { step: null, instants: [] }
  }
  const lo = Math.min(d0, d1)
  const hi = Math.max(d0, d1)
  const step = chooseTimeStep(lo, hi, count)
  if (step == null)
    return { step: null, instants: [] }
  const instants = stepInstants(step, lo, hi, zone)
  return { step, instants: d1 < d0 ? instants.reverse() : instants }
}

// ─── 比例尺标记 ──────────────────────────────────────────────────────────

const TIME_SCALE = Symbol.for('@astryx-vue/charts/time-scale/v1')

/** 时间比例尺附带的时区与域信息。 */
export interface TimeScaleInfo {
  readonly zone: TimeZoneID
  readonly domain: readonly [number, number] | null
}

/** 将 `scale` 标记为时间轴比例尺并返回自身。 */
export function markTimeScale<T extends ChartScale>(
  scale: T,
  info: TimeScaleInfo,
): T {
  Object.defineProperty(scale, TIME_SCALE, { value: info, enumerable: false })
  return scale
}

/** 读取 `scale` 上标记的时间轴信息；非时间轴返回 `undefined`。 */
export function timeScaleInfo(scale: ChartScale): TimeScaleInfo | undefined {
  return Object.hasOwn(scale, TIME_SCALE)
    ? (scale as unknown as Record<symbol, TimeScaleInfo>)[TIME_SCALE]
    : undefined
}
