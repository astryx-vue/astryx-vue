import type { PowerSearchSheetMessages } from '../locale/messages/power-search-sheet.js'
import type { PowerSearchMessages } from '../locale/messages/power-search.js'
import type { CalendarSystem } from '../utils/calendarSystem.js'
import type { EnumItem, FilterValue, OperatorValue } from './types.js'
import { createListFormatter } from '../locale/listFormat.js'
import { powerSearchSheetMessages } from '../locale/messages/power-search-sheet.js'
import { formatCalendarInstant } from '../utils/calendarFormat.js'
import { characterCount, truncateCharacters } from '../utils/characters.js'
import { isDateOnlyOperator, resolveDateZone } from './dateZone.js'
import { relativeDateLabel } from './relativeDates.js'

function truncate(value: string, maxLength: number): string {
  return truncateCharacters(value, maxLength)
}

function enumLabel(value: string, values: readonly EnumItem[]): string {
  return values.find(item => item.value === value)?.label ?? value
}

function formatNumber(value: number, locale: string, units?: string): string {
  const formatted = new Intl.NumberFormat(locale).format(value)
  return units ? `${formatted} ${units}` : formatted
}

/** 带时刻的日期，例如 "Oct 30, 2026, 3:00 PM"。日期按 `calendar` 写，默认公历。 */
export function formatDateAbsolute(unixSeconds: number, locale: string, timeZone?: string, calendar: CalendarSystem = 'gregory'): string {
  return formatCalendarInstant(calendar, new Date(unixSeconds * 1000), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }, locale, timeZone || undefined)
}

/** 只有日期，例如 "Oct 30, 2026"。日期按 `calendar` 写，默认公历。 */
export function formatDateAbsoluteCompact(unixSeconds: number, locale: string, timeZone?: string, calendar: CalendarSystem = 'gregory'): string {
  return formatCalendarInstant(calendar, new Date(unixSeconds * 1000), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }, locale, timeZone || undefined)
}

/** 几项按 `locale` 的列表格式连起来（德语是 "a, b und c"）；放不下时改写成数量。 */
function joinOrCount(labels: readonly string[], maxLength: number, locale: string, countLabel: (count: number) => string): string {
  if (labels.length === 0)
    return ''
  if (labels.length === 1)
    return truncate(labels[0] ?? '', maxLength)
  const joined = createListFormatter(locale)(labels)
  if (characterCount(joined) <= maxLength)
    return joined
  return countLabel(labels.length)
}

/**
 * 筛选标签上值的文字，按 `locale` 写：多项按这门语言的列表格式连起来，数字用它的数字格式，
 * 相对日期读作选项上的文字（「3 天前」，不是存下的 `3d_ago`），文字由 `sheetMessages` 给出，
 * 不传时用英文。放不下 `maxLength` 时列表改写成数量。
 */
export function formatFilterValue(
  operatorValue: OperatorValue,
  filterValue: FilterValue,
  maxLength: number,
  messages: PowerSearchMessages,
  locale: string,
  timeZone?: string,
  calendar: CalendarSystem = 'gregory',
  sheetMessages: PowerSearchSheetMessages = powerSearchSheetMessages.en,
): string {
  switch (filterValue.type) {
    case 'empty':
      return ''
    case 'string':
      return truncate(filterValue.value, maxLength)
    case 'integer':
      return formatNumber(filterValue.value, locale, operatorValue.type === 'integer' ? operatorValue.units : undefined)
    case 'float':
      return formatNumber(filterValue.value, locale, operatorValue.type === 'float' ? operatorValue.units : undefined)
    case 'enum':
      return truncate(operatorValue.type === 'enum' ? enumLabel(filterValue.value, operatorValue.values) : filterValue.value, maxLength)
    case 'string_list':
      return joinOrCount(filterValue.value, maxLength, locale, messages.itemsCount)
    case 'enum_list': {
      const labels = operatorValue.type === 'enum_list'
        ? filterValue.value.map(value => enumLabel(value, operatorValue.values))
        : filterValue.value
      return joinOrCount(labels, maxLength, locale, messages.itemsCount)
    }
    case 'entity_list':
      return joinOrCount(filterValue.value.map(entity => entity.label), maxLength, locale, messages.entitiesCount)
    case 'time':
      return filterValue.value
    case 'date_absolute':
      return truncate(
        isDateOnlyOperator(operatorValue)
          ? formatDateAbsoluteCompact(filterValue.unixSeconds, locale, resolveDateZone(timeZone, true), calendar)
          : formatDateAbsolute(filterValue.unixSeconds, locale, timeZone, calendar),
        maxLength,
      )
    case 'date_relative':
      return truncate(
        operatorValue.type === 'date_relative' ? relativeDateLabel(operatorValue, filterValue.value, sheetMessages) : filterValue.value,
        maxLength,
      )
    case 'date_range':
      return messages.dateRange
    case 'custom':
      return truncate(operatorValue.type === 'custom' ? operatorValue.getString(filterValue.value) : filterValue.value, maxLength)
    case 'nested':
      return messages.filtersCount(filterValue.value.length)
  }
}
