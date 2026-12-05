import type { ChartValueFormat, SeriesDef } from '../types.js'
import type { CurveType } from './linePath.js'
import { h } from 'vue'
import { seriesFill } from '../markColor.js'
import { isFinitePoint, linePath, resolveLinePoints } from './linePath.js'

export type { CurveType }

export interface LineOptions {
  color?: string
  /**
   * 点怎么连。默认 `'linear'`：直线段，实测数据保持直线段，每个值读起来就是一个点。
   * `'monotone'` 和 `'natural'` 会在点和点之间画出平滑出来的值。
   */
  curve?: CurveType
  strokeWidth?: number
  dots?: boolean
  label?: string
  /**
   * 这个系列的值在提示框和隐藏数据表里怎么写。拿到每个值（空值也算）、provider 的语言和历法；
   * 返回 `null` 或 `undefined` 读作「无数据」。
   */
  formatValue?: ChartValueFormat
}

/**
 * 折线系列。
 *
 * 缺失值和非有限值给 NaN，画的时候会断开（而不是掉到基线画出一条假线），
 * 逐点的小圆点也只画在有限的位置上。
 */
export function line(dataKey: string, options: LineOptions = {}): SeriesDef {
  const color = options.color
  const curve = options.curve ?? 'linear'
  const strokeWidth = typeof options.strokeWidth === 'number' && Number.isFinite(options.strokeWidth)
    ? Math.max(0, options.strokeWidth)
    : 2
  const dots = options.dots ?? false
  const dotRadius = 3

  const seriesDef: SeriesDef = {
    type: 'line',
    key: dataKey,
    dataKeys: [dataKey],
    color,
    label: options.label ?? dataKey,
    formatValue: options.formatValue,
    layout: dots ? { xOverhang: dotRadius } : {},

    resolve(ctx) {
      return resolveLinePoints(ctx, dataKey)
    },

    render(resolved) {
      if (resolved.length === 0)
        return null

      const strokeColor = seriesFill(seriesDef, color)
      return h('g', [
        h('path', {
          'd': linePath(resolved, curve),
          'fill': 'none',
          'stroke': strokeColor,
          'stroke-width': strokeWidth,
        }),
        dots
          ? resolved.filter(isFinitePoint).map(p => h('circle', {
              key: p.dataIndex,
              cx: p.px,
              cy: p.py,
              r: dotRadius,
              fill: strokeColor,
            }))
          : null,
      ])
    },
  }

  return seriesDef
}
