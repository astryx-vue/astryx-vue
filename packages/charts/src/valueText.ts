import type { ChartValueFormat } from './types.js'

/** 一个有值、没声明格式的数据点默认怎么写。 */
export const defaultValueText: (value: unknown) => string = String

/**
 * 一个图表值显示成什么文字。空值（`null`、`undefined`）读作 `noDataText`；
 * 其余的值，`NaN` 和无穷大在内，都按默认写法。提示框和隐藏数据表共用它，两处写法一致。
 */
export function resolveValueText(value: unknown, noDataText: string): string {
  return value == null ? noDataText : defaultValueText(value)
}

/** 格式化一个值时除了值本身还要的东西。 */
export interface ValueTextContext {
  /** 空值、或格式返回 `null`、`undefined` 时显示的翻译文字。 */
  readonly noDataText: string
  readonly locale: string
  readonly calendar: string
}

/**
 * 一个图表值在有（或没有）声明格式时显示成什么文字。格式拿到每一个值，空值也一样；
 * 返回 `null` 或 `undefined` 读作 `noDataText`，返回字符串（空串也算）就照原样显示。
 * 没有格式时按 `resolveValueText`。
 */
export function formatValueText(value: unknown, format: ChartValueFormat | undefined, context: ValueTextContext): string {
  if (format == null)
    return resolveValueText(value, context.noDataText)
  return format(value, context.locale, context.calendar) ?? context.noDataText
}
