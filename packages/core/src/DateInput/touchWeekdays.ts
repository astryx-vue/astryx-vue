import type { ComputedRef } from 'vue'
import type { WeekStartsOn } from '../composables/useDateRange.js'
import { computed } from 'vue'
import { weekStartIndex } from '../Calendar/calendarDate.js'
import { standaloneShortWeekdayNames } from '../locale/format.js'
import { useAstryxLocale } from '../locale/index.js'

/** 月历上方那一行星期简称，从一周的第一天排起。月份滚动器和手指下的翻页月历共用。 */
export function useTouchWeekdays(weekStartsOn: () => WeekStartsOn | undefined): ComputedRef<string[]> {
  const locale = useAstryxLocale()
  return computed(() => {
    const names = standaloneShortWeekdayNames(locale.value)
    const start = weekStartIndex(weekStartsOn())
    return Array.from({ length: 7 }, (_, index) => names[(index + start) % 7] ?? '')
  })
}
