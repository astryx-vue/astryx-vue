import type { ResolvedPoint, SeriesDef } from '../types.js'
import type { FollowedSeries } from './follow.js'
import { curveLinear, area as d3Area } from 'd3-shape'
import { h } from 'vue'
import { DEFAULT_SERIES_COLOR } from '../types.js'
import { xPixel } from '../utils.js'
import { attachSeries, linkedColorOf } from './follow.js'

interface BandBounds {
  /** 上界的数据列 */
  upper: string
  /** 下界的数据列 */
  lower: string
  /** 带的填充透明度。@default 0.15 */
  opacity?: number
}

/**
 * `band()` 的选项。要么给带自己的 `color`，要么给它跟随的系列，不能都给。
 */
export type BandOptions = BandBounds & (
  | {
    /** 独立的带的填充色。@default 'var(--color-accent)' */
    color?: string
    series?: never
  }
  | {
    /**
     * 这条带跟随的折线：`follow(line)`，`line` 是图表 `series` 里的一个 `line()` 定义。
     * 带就用那条线的颜色：线写了颜色用它，否则用线分到的调色板颜色。带不占调色板槽位，
     * 不进图例、提示框和数据表。那条线不在图表的 `series` 里时，带用兜底的系列色，
     * 开发期图表警告一次。
     */
    series: FollowedSeries
    color?: never
  }
)

/**
 * 置信区间带：上下界之间的那条面积。
 *
 * 上下界缺失或不是数字时给 NaN，画的时候断成空洞，而不是塌成一条零基线。
 * 属于标注类标记，不进图例和提示框。
 *
 * 给 `series: follow(line)`（同一张图里的 `line()` 定义），带就用那条线的颜色。
 * 带在 `series` 里保留自己的位置，所以可以排在线前面、画在线下面。
 *
 * @example
 * ```
 * const forecast = line('forecast')
 * const series = [
 *   band({ series: follow(forecast), upper: 'hi95', lower: 'lo95', opacity: 0.1 }),
 *   band({ series: follow(forecast), upper: 'hi80', lower: 'lo80' }),
 *   forecast,
 * ]
 * ```
 */
export function band(options: BandOptions): SeriesDef {
  // 给了 `series` 就以它为准：链接断了、或者给的不是 follow() 的句柄，也不画 `color`。
  const standaloneColor = (options.series === undefined ? options.color : undefined) ?? DEFAULT_SERIES_COLOR
  const opacity = options.opacity ?? 0.15

  const def: SeriesDef = {
    type: 'band',
    key: `band-${options.upper}-${options.lower}`,
    dataKeys: [options.upper, options.lower],
    layout: {},

    resolve(ctx): ResolvedPoint[] {
      const { data, xKey, xScale, yScale } = ctx
      const points: ResolvedPoint[] = []
      for (let i = 0; i < data.length; i++) {
        const d = data[i]
        // 缺失的上下界给 NaN，画的时候面积断开，而不是扎一根尖线到坐标轴。
        const upperVal = d[options.upper]
        const lowerVal = d[options.lower]
        const upper = typeof upperVal === 'number' && Number.isFinite(upperVal) ? upperVal : Number.NaN
        const lower = typeof lowerVal === 'number' && Number.isFinite(lowerVal) ? lowerVal : Number.NaN
        points.push({
          px: xPixel(d, xKey, xScale),
          py: yScale(upper),
          py0: yScale(lower),
          dataIndex: i,
        })
      }
      return points
    },

    render(resolved, ctx) {
      if (resolved.length === 0)
        return null
      const areaGen = d3Area<ResolvedPoint>()
        .defined(d => Number.isFinite(d.px) && Number.isFinite(d.py) && Number.isFinite(d.py0))
        .x(d => d.px)
        .y0(d => d.py0)
        .y1(d => d.py)
        .curve(curveLinear)
      const pathD = areaGen(resolved) ?? ''
      if (!pathD)
        return null
      const color = linkedColorOf(ctx) ?? standaloneColor
      return h('path', { 'd': pathD, 'fill': color, 'fill-opacity': opacity, 'stroke': 'none' })
    },
  }

  attachSeries(def, 'band', options.series)
  return def
}
