import type { VNode } from 'vue'
import type { ChartScale, SeriesDef } from '../types.js'
import { h } from 'vue'
import { warnOnce } from '../devWarning.js'
import { isBandScale } from '../utils.js'
import { annotationLabel, BADGE_H, clamp, labelWidth } from './annotationLabel.js'

interface ReferenceLineStyle {
  /** 线或带的颜色 */
  color?: string
  /** 描边宽度（画线时用） */
  strokeWidth?: number
  /** 虚线样式 */
  strokeDasharray?: string
  /** 文字标签 */
  label?: string
  /** 标签位置：横线沿线的左端（`start`）或右端（`end`）；竖线是绘图区底部（`start`）或顶部（`end`） */
  labelPosition?: 'start' | 'end'
  /** 涂带的透明度（设了 `y2` 或 `x2` 时用） */
  bandOpacity?: number
}

interface HorizontalReferenceLineOptions extends ReferenceLineStyle {
  /** 在这个 y 值处画一条横线 */
  y?: number
  /** 第二个 y 值——在 y 和 y2 之间涂一条带 */
  y2?: number
  x?: never
  x2?: never
}

interface VerticalReferenceLineOptions extends ReferenceLineStyle {
  /** 在这个 x 处画一条竖线：数值 x 轴上写数字，分类 x 轴上写分类名 */
  x: number | string
  /** 第二个 x 值——在 x 和 x2 之间涂一条带。分类 x 轴上带子把两端的分类整个盖住。 */
  x2?: number | string
  y?: never
  y2?: never
}

/** 横向参考（`y`、`y2`）或纵向参考（`x`、`x2`）。 */
export type ReferenceLineOptions = HorizontalReferenceLineOptions | VerticalReferenceLineOptions

/**
 * 一个值在 x 轴上占的像素区间，没有位置时返回 null。数值轴上的数字只占一个点；
 * 分类占它的一整步：自己的带再加两侧各半个间隙，所以相邻分类的区间正好接上。
 */
function xExtent(value: number | string, xScale: ChartScale): [number, number] | null {
  if (isBandScale(xScale)) {
    const bandStart = typeof value === 'string' ? xScale(value) : undefined
    if (bandStart == null)
      return null
    const center = bandStart + xScale.bandwidth() / 2
    const halfStep = xScale.step() / 2
    return [center - halfStep, center + halfStep]
  }
  if (typeof value !== 'number' || !Number.isFinite(value))
    return null
  const px = xScale(value)
  return Number.isFinite(px) ? [px, px] : null
}

/**
 * 横向或纵向的参考线、参考带。它不是数据系列，画在固定的值上。
 *
 * 画的位置要现算（取决于比例尺、绘图区大小和标签宽度），所以这个工厂没有点位可算，
 * `resolve()` 永远返回空数组——所有几何都在 `render()` 里。
 * 标签牌会被夹在绘图区内（绘图区本身是裁切的），横竖两个方向都一样；没有位置的值什么也不画。
 * 数值 x 轴上 `x` 写数字，分类 x 轴上写分类名，x 区间把两端分类整个盖住。
 *
 * @example
 * ```
 * series: [line('revenue'), referenceLine({ y: 100, label: '目标' })]
 * series: [line('visitors'), referenceLine({ x: 'Jun 10', x2: 'Jun 11', label: '故障' })]
 * ```
 */
export function referenceLine(options: ReferenceLineOptions): SeriesDef {
  const color = options.color ?? 'var(--astryx-color-border-emphasized)'
  const strokeWidth = options.strokeWidth ?? 1
  const strokeDasharray = options.strokeDasharray ?? '6 3'
  const label = options.label
  const labelPosition = options.labelPosition ?? 'end'
  const bandOpacity = options.bandOpacity ?? 0.1

  const textW = labelWidth(label)

  function dashedLine(x1: number, x2: number, y1: number, y2: number, key?: number): VNode {
    return h('line', { key, x1, x2, y1, y2, 'stroke': color, 'stroke-width': strokeWidth, 'stroke-dasharray': strokeDasharray })
  }

  return {
    type: 'referenceLine',
    key: `ref-${options.y ?? options.x ?? 'none'}`,
    dataKeys: [],
    layout: {},

    resolve() {
      return []
    },

    render(_resolved, ctx) {
      const { width, height, xScale, yScale } = ctx
      // 标签牌不许跑出（被裁切的）绘图区。
      const bxMax = width - textW - 2

      if (options.y != null) {
        if (!Number.isFinite(options.y))
          return null
        const py = yScale(options.y)
        if (!Number.isFinite(py))
          return null
        const desiredBx = labelPosition === 'end' ? bxMax : 2
        const bx = clamp(desiredBx, 2, bxMax)
        const labelTopY = clamp(py - BADGE_H / 2, 0, height - BADGE_H)
        const badge = label ? annotationLabel(bx, labelTopY, textW, color, label) : null

        // 带模式：y 和 y2 之间涂一条
        if (options.y2 != null && Number.isFinite(options.y2)) {
          const py2 = yScale(options.y2)
          const top = Math.min(py, py2)
          const bandHeight = Math.abs(py2 - py)
          return h('g', [
            h('rect', { x: 0, y: top, width, height: bandHeight, fill: color, opacity: bandOpacity }),
            dashedLine(0, width, py, py),
            dashedLine(0, width, py2, py2),
            badge,
          ])
        }

        return h('g', [dashedLine(0, width, py, py), badge])
      }

      if (options.x != null) {
        const from = xExtent(options.x, xScale)
        if (from == null)
          return null
        const to = options.x2 != null ? xExtent(options.x2, xScale) : null
        if (options.x2 != null && to == null) {
          warnOnce(
            'charts/referenceLine/x2-without-position',
            'referenceLine',
            'x2 has no position on this x axis, so only the line at x draws. '
            + 'A number places on a numeric x axis; a string names a category of a categorical x axis.',
          )
        }
        const labelTopY = clamp(labelPosition === 'end' ? 4 : height - BADGE_H - 4, 0, height - BADGE_H)
        const center = (from[0] + from[1]) / 2
        const start = to != null ? Math.min(from[0], to[0]) : center
        const end = to != null ? Math.max(from[1], to[1]) : center

        // 两端数值相等时落到下面的单条竖线。
        if (end > start) {
          const visibleStart = Math.max(start, 0)
          const visibleEnd = Math.min(end, width)
          // 区间只碰到绘图区边缘时没有可涂的部分。
          if (visibleEnd <= visibleStart)
            return null
          const edges = [start, end].filter(e => e >= 0 && e <= width)
          // 标签牌要自身宽度加两侧各 2px，还要整个高度；绘图区更小时区间不画标签牌。
          const badgeFits = bxMax >= 2 && height >= BADGE_H
          const bx = clamp((visibleStart + visibleEnd) / 2 - textW / 2, 2, bxMax)
          return h('g', [
            h('rect', { x: visibleStart, y: 0, width: visibleEnd - visibleStart, height, fill: color, opacity: bandOpacity }),
            edges.map((edge, i) => dashedLine(edge, edge, 0, height, i)),
            label && badgeFits ? annotationLabel(bx, labelTopY, textW, color, label) : null,
          ])
        }

        const px = (start + end) / 2
        const bx = clamp(px - textW / 2, 2, bxMax)
        return h('g', [
          dashedLine(px, px, 0, height),
          label ? annotationLabel(bx, labelTopY, textW, color, label) : null,
        ])
      }

      return null
    },
  }
}
