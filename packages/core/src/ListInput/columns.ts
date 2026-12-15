import type { ColumnWidth } from '../Table/types.js'

/** 比例列没有指定最小宽度时的兜底值。 */
const DEFAULT_MIN_COLUMN_WIDTH_PX = 140

/** 把列宽配置翻成一条 CSS grid 轨道。 */
export function resolveColumnTrack(width?: ColumnWidth): string {
  if (width?.type === 'pixel')
    return `${width.value}px`
  const proportion = width?.value ?? 1
  const minWidth = width?.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH_PX
  return `minmax(${minWidth}px, ${proportion}fr)`
}

/** 所有列拼成 `grid-template-columns`。 */
export function resolveGridTemplate(columns: { width?: ColumnWidth }[]): string {
  return columns.map(column => resolveColumnTrack(column.width)).join(' ')
}

/** 第一个重复出现的值；没有重复时为 undefined。 */
export function firstDuplicate(values: readonly string[]): string | undefined {
  const seen = new Set<string>()
  for (const value of values) {
    if (seen.has(value))
      return value
    seen.add(value)
  }
  return undefined
}
