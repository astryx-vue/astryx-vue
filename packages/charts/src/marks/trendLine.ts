import type { ResolvedPoint, SeriesDef } from '../types.js'
import type { CurveType } from './linePath.js'
import { h } from 'vue'
import { annotationLabel, BADGE_H, clamp, labelWidth } from './annotationLabel.js'
import { isFinitePoint, linePath, resolveLinePoints } from './linePath.js'

export interface TrendLineOptions {
  /** 描边和标签的颜色。默认是次要文字色。 */
  color?: string
  /** 点怎么连，和 `line()` 一样。默认 `'linear'`。 */
  curve?: CurveType
  /** 描边宽度。默认 `1.5`。 */
  strokeWidth?: number
  /** 虚线样式。默认 `'6 3'`。 */
  strokeDasharray?: string
  /**
   * 画在线上最后一个可见点处的标签牌文字。标签牌宽度按字数估算，标签很长或字形很宽时
   * 文字可能溢出。绘图区窄得放不下标签牌加两侧一点留白、或者比标签牌还矮时，不画标签牌。
   */
  label?: string
}

const DEFAULT_COLOR = 'var(--astryx-color-text-secondary)'
const DEFAULT_STROKE_WIDTH = 1.5
const DEFAULT_DASH = '6 3'
const LABEL_GAP = 4
const BADGE_INSET = 2

/**
 * 线上落在绘图区内的最后一个有限点。只有一个有限点的线画不出可见的描边，
 * 所以也不给标签牌。
 */
function lastVisiblePoint(points: ResolvedPoint[], width: number, height: number): ResolvedPoint | undefined {
  if (points.length < 2)
    return undefined
  for (let i = points.length - 1; i >= 0; i--) {
    const p = points[i]
    if (p.px >= 0 && p.px <= width && p.py >= 0 && p.py <= height)
      return p
  }
  return undefined
}

/**
 * 趋势线：穿过每行数据一个值的标注，比如拟合趋势、移动平均、预测或目标路径。
 * 值由你算好；图表像 `line()` 一样把它们画成虚线，但不进提示框、图例、调色板和隐藏数据表。
 *
 * 它的有限值和其他系列一样参与自动 y 轴范围。平滑的 `curve` 仍可能冲出范围，
 * 超出绘图区的部分会被裁掉。要固定刻度就给图表设 `yDomain`。预测要给未来的 x 准备数据行。
 *
 * 和 `line()` 不同，遇到缺失值或非有限值时线会连过去：标注上缺一行只是没说这个值。
 * 所以有缺行的移动平均或预测会连成一条；确实需要断开时画成两个标记。数据行按顺序连接，
 * 散点数据先按 x 排序。在图表的 `subtitle` 或图旁的可见文字里说明趋势表示什么，
 * `subtitle` 就是图表的无障碍描述。读者需要的确切数值（比如预测值）放在图表之外给出，
 * 这个标记不对外暴露任何值。
 *
 * @example
 * ```
 * series: [dot('loadTimeMs'), trendLine('trendMs', { label: '趋势' })]
 * ```
 */
export function trendLine(dataKey: string, options: TrendLineOptions = {}): SeriesDef {
  const color = options.color ?? DEFAULT_COLOR
  const curve = options.curve ?? 'linear'
  const strokeWidth = typeof options.strokeWidth === 'number' && Number.isFinite(options.strokeWidth)
    ? Math.max(0, options.strokeWidth)
    : DEFAULT_STROKE_WIDTH
  const strokeDasharray = options.strokeDasharray ?? DEFAULT_DASH
  const label = options.label
  const textW = labelWidth(label)

  return {
    type: 'trendLine',
    key: `trend-${dataKey}`,
    dataKeys: [dataKey],
    label,
    layout: {},

    resolve() {
      return []
    },

    render(_resolved, ctx) {
      // 跨过没有值的行连线是有意的：标注上缺一行只是没说这个值。
      const points = resolveLinePoints(ctx, dataKey).filter(isFinitePoint)
      const pathD = linePath(points, curve)
      if (pathD === '')
        return null
      const { width, height } = ctx
      const badgeFits = textW + 2 * BADGE_INSET <= width && BADGE_H <= height
      const anchor = label && strokeWidth > 0 && badgeFits
        ? lastVisiblePoint(points, width, height)
        : undefined
      return h('g', [
        h('path', {
          'd': pathD,
          'fill': 'none',
          'stroke': color,
          'stroke-width': strokeWidth,
          'stroke-dasharray': strokeDasharray,
        }),
        label && anchor
          ? annotationLabel(
              clamp(anchor.px - textW, BADGE_INSET, width - textW - BADGE_INSET),
              clamp(anchor.py - BADGE_H - LABEL_GAP, 0, height - BADGE_H),
              textW,
              color,
              label,
            )
          : null,
      ])
    },
  }
}
