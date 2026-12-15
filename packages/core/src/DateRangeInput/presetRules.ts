import type { DateRange } from './types.js'
import { isRangeWithinSpan } from '../composables/useDateRange.js'
import { plainDateToDate } from '../utils/plainDate.js'
import { rangeDay } from './rangeDisplay.js'

export interface PresetBounds {
  min?: string
  max?: string
  dateConstraints?: ReadonlyArray<(date: Date) => boolean>
  minRangeSpan?: number
  maxRangeSpan?: number
}

function isDayAllowed(iso: string, bounds: PresetBounds): boolean {
  if (bounds.min != null && iso < bounds.min)
    return false
  if (bounds.max != null && iso > bounds.max)
    return false
  const date = plainDateToDate(rangeDay(iso))
  return bounds.dateConstraints?.every(constraint => constraint(date)) ?? true
}

/** 预设的范围能不能选：两端都在 `min`、`max` 和日期约束之内，跨度也在最短最长之间。 */
export function isPresetRangeAllowed(range: DateRange, bounds: PresetBounds): boolean {
  return isRangeWithinSpan(range, bounds.minRangeSpan, bounds.maxRangeSpan)
    && isDayAllowed(range.start, bounds)
    && isDayAllowed(range.end, bounds)
}
