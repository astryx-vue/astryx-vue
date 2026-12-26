/** JavaScript `Date` 可表示的距纪元最大毫秒数。 */
export const DATE_RANGE_LIMIT = 8_640_000_000_000_000

export const SECOND = 1000
export const MINUTE = 60 * SECOND
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR
export const WEEK = 7 * DAY
export const MONTH = 30 * DAY
export const YEAR = 365 * DAY
export const SINGLE_INSTANT_PAD = 12 * HOUR

/** 时间轴时区配置。 */
export type TimeZoneID = 'local' | 'UTC'

export type TimeUnit
  = | 'millisecond'
    | 'second'
    | 'minute'
    | 'hour'
    | 'day'
    | 'week'
    | 'month'
    | 'year'

/** 日历步长：单位与正整数计数。 */
export interface TimeStep {
  readonly unit: TimeUnit
  readonly count: number
}

/** 时间轴生成的刻度及对应步长。 */
export interface TimeTicks {
  readonly step: TimeStep | null
  readonly instants: readonly number[]
}

/**
 * 选取接近 `span / count` 的 1、2 或 5 乘以 10 的幂次；
 * 切换阈值取相邻因子之间的几何平均数，与数值轴刻度一致。
 */
function niceStep(span: number, count: number): number {
  const raw = span / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const error = raw / power
  const factor
    = error >= Math.sqrt(50)
      ? 10
      : error >= Math.sqrt(10)
        ? 5
        : error >= Math.SQRT2
          ? 2
          : 1
  return factor * power
}

const STEP_TABLE: readonly (readonly [TimeUnit, number])[] = [
  ['second', 1],
  ['second', 5],
  ['second', 15],
  ['second', 30],
  ['minute', 1],
  ['minute', 5],
  ['minute', 15],
  ['minute', 30],
  ['hour', 1],
  ['hour', 3],
  ['hour', 6],
  ['hour', 12],
  ['day', 1],
  ['day', 2],
  ['week', 1],
  ['month', 1],
  ['month', 3],
  ['year', 1],
]

export const UNIT_DURATION: Record<TimeUnit, number> = {
  millisecond: 1,
  second: SECOND,
  minute: MINUTE,
  hour: HOUR,
  day: DAY,
  week: WEEK,
  month: MONTH,
  year: YEAR,
}

/** 返回步长的名义毫秒长度，仅用于步长排序与选择。 */
export function stepDuration(step: TimeStep): number {
  return UNIT_DURATION[step.unit] * step.count
}

/**
 * 选取在 `[lo, hi]` 区间内大约产生 `count` 个刻度的步长；
 * 落在两个表项之间时按比率取更接近目标的一档。
 */
export function chooseTimeStep(
  lo: number,
  hi: number,
  count: number,
): TimeStep | null {
  if (!(count > 0) || !(hi > lo))
    return null
  const target = (hi - lo) / count
  const durations = STEP_TABLE.map(([unit, stepCount]) => UNIT_DURATION[unit] * stepCount)
  let i = 0
  while (i < durations.length && durations[i]! <= target)
    i++
  if (i === STEP_TABLE.length) {
    const years = Math.floor(niceStep((hi - lo) / YEAR, count))
    return { unit: 'year', count: Math.max(1, years) }
  }
  if (i === 0) {
    const ms = Math.max(1, Math.floor(niceStep(hi - lo, count)))
    return ms >= SECOND
      ? { unit: 'second', count: 1 }
      : { unit: 'millisecond', count: ms }
  }
  const [unit, n] = target / durations[i - 1]! < durations[i]! / target
    ? STEP_TABLE[i - 1]!
    : STEP_TABLE[i]!
  return { unit, count: n }
}

/**
 * 返回比 `step` 更粗的候选步长列表（从细到粗）：
 * 先列日历表剩余项，再按跨度列出 1、2、5 乘以 10 的幂次年步长。
 */
export function coarserSteps(step: TimeStep, spanMs: number): TimeStep[] {
  const steps: TimeStep[] = []
  const own = stepDuration(step)
  if (step.unit === 'millisecond') {
    for (const ms of [1, 2, 5, 10, 20, 50, 100, 200, 500]) {
      if (ms > step.count)
        steps.push({ unit: 'millisecond', count: ms })
    }
  }
  for (const [unit, count] of STEP_TABLE) {
    if (UNIT_DURATION[unit] * count > own)
      steps.push({ unit, count })
  }
  const startYears = step.unit === 'year' ? step.count : 1
  for (let power = 1; power <= DATE_RANGE_LIMIT / YEAR; power *= 10) {
    for (const factor of [1, 2, 5]) {
      const years = factor * power
      if (years > startYears && years * YEAR <= Math.max(spanMs, YEAR))
        steps.push({ unit: 'year', count: years })
    }
  }
  return steps
}
