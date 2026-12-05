import type { SeriesDef } from './types.js'
import type { ValueTextContext } from './valueText.js'
import { DEFAULT_SERIES_COLOR, isUtilityMarkType } from './types.js'
import { formatValueText } from './valueText.js'

/**
 * 提示框里的一行：某个系列在鼠标停留的 x 位置上的取值。
 * 形状稳定，用户可以依赖它写自己的提示框内容。
 */
export interface TooltipSeriesValue {
  /** 系列键（就是 SeriesDef.key） */
  key: string
  /** 显示文案，系列没写就用 key */
  label: string
  /** 系列颜色 */
  color: string
  /** 标记类型——决定默认样式里色块的形状 */
  type: string
  /** 这个系列在鼠标位置的原始值 */
  value: unknown
  /** 默认提示框给 `value` 显示的文字：系列 `formatValue` 的结果，或者图表的默认文字。 */
  formattedValue: string
}

/** 没有图表上下文时（比如直接调用）用的格式化上下文。 */
const DEFAULT_TEXT_CONTEXT: ValueTextContext = { noDataText: 'No data', locale: 'en', calendar: 'gregory' }

/**
 * 生成提示框要显示的行。跳过标注类标记、不读任何数据列的系列，也跳过布局没能算出点位的系列。
 * 每行的文字用它自己系列的格式。
 *
 * 纯函数、同步，调用方可以放心缓存结果。
 */
export function deriveTooltipSeriesValues(
  series: readonly SeriesDef[],
  datum: Record<string, unknown> | undefined,
  resolvedKeys: ReadonlySet<string>,
  textContext: ValueTextContext = DEFAULT_TEXT_CONTEXT,
): TooltipSeriesValue[] {
  if (!datum)
    return []

  const out: TooltipSeriesValue[] = []
  for (const s of series) {
    if (isUtilityMarkType(s.type) || s.dataKeys.length === 0)
      continue
    // resolvedKeys 里放的是布局分配的 `_uid`（不会重名），不是 `key`。
    if (!s._uid || !resolvedKeys.has(s._uid))
      continue
    const value = datum[s.dataKeys[0]]
    out.push({
      key: s.key,
      label: s.label ?? s.key,
      // 和图表例用同一套优先级，所以同一个系列的色块在提示框和图例里颜色一致。
      color: s.color ?? s._resolvedColor ?? DEFAULT_SERIES_COLOR,
      type: s.type,
      value,
      formattedValue: formatValueText(value, s.formatValue, textContext),
    })
  }
  return out
}

/**
 * 图表画的主系列是不是不止一个。是的话默认卡片每行都写系列名，悬停处只算出一行时也一样。
 */
export function hasMultiplePrimarySeries(series: readonly SeriesDef[]): boolean {
  return series.filter(s => !isUtilityMarkType(s.type)).length > 1
}

/**
 * 鼠标停在某个下标上时，这个系列要不要画一个悬停圆点。
 * 柱状改成高亮整条「带」，标注类标记没有数据点可高亮。
 */
export function shouldRenderHoverDot(seriesType: string): boolean {
  return seriesType !== 'bar' && !isUtilityMarkType(seriesType)
}
