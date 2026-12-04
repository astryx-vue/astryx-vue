import type { ResolvedPoint, SeriesDef } from '../types.js'
import type { FollowedSeries } from './follow.js'
import { h } from 'vue'
import { xPixel } from '../utils.js'
import { attachSeries } from './follow.js'

export interface ErrorBarOptions {
  /** 上界的数据列 */
  high: string
  /** 下界的数据列 */
  low: string
  /** 描边颜色 */
  color?: string
  /** 描边宽度 */
  strokeWidth?: number
  /** 须线两端小横杠的宽度（像素） */
  capWidth?: number
  /**
   * 这些误差条跟随的柱子：`follow(bar)`，`bar` 是图表 `series` 里的一个 `bar()` 定义。
   * 每根须线画在那根柱子同一行的点的 x 上，分组、堆叠时也一样。上下界仍然读 `high`
   * 和 `low`。柱子不在图表的 `series` 里时，须线保留自己的 x（分类轴上是分类中心，
   * 线性轴上是数据的 x），开发期图表警告一次。
   */
  series?: FollowedSeries
}

/**
 * 误差条（须线）系列：上下界是绝对值，所以不对称的区间也能画。
 * 配对 `bar()` 或 `dot()` 用。缺任何一侧上下界的点画的时候跳过，
 * 而不是贴着坐标轴画一根误导人的零高度须线。
 * 属于标注类标记，不进图例和提示框。
 *
 * 给 `series: follow(bar)`（同一张图里的 `bar()` 定义），每根须线就画在那根柱子上，
 * 柱子分组或堆叠并排时也一样。
 *
 * @example
 * ```
 * const control = bar('control', { group: 'variant' })
 * const test = bar('test', { group: 'variant' })
 * const series = [
 *   control,
 *   test,
 *   errorBar({ series: follow(control), high: 'controlHi', low: 'controlLo' }),
 *   errorBar({ series: follow(test), high: 'testHi', low: 'testLo' }),
 * ]
 * ```
 */
export function errorBar(options: ErrorBarOptions): SeriesDef {
  const { high, low } = options
  const color = options.color ?? 'var(--astryx-color-text-primary)'
  const strokeWidth = options.strokeWidth ?? 1.5
  const capWidth = options.capWidth ?? 8

  const def: SeriesDef = {
    type: 'errorBar',
    key: `errorBar-${high}-${low}`,
    dataKeys: [high, low],
    layout: {},

    resolve(ctx): ResolvedPoint[] {
      const { data, xKey, xScale, yScale } = ctx
      const points: ResolvedPoint[] = []
      for (let i = 0; i < data.length; i++) {
        const d = data[i]
        // 缺一侧就给 NaN，画的时候整根须线跳过，避免把小横杠锚在坐标轴上。
        const hiVal = d[high]
        const loVal = d[low]
        const upper = typeof hiVal === 'number' && Number.isFinite(hiVal) ? hiVal : Number.NaN
        const lower = typeof loVal === 'number' && Number.isFinite(loVal) ? loVal : Number.NaN
        points.push({
          px: xPixel(d, xKey, xScale),
          py: yScale(upper),
          py0: yScale(lower),
          dataIndex: i,
        })
      }
      return points
    },

    render(resolved) {
      // 非有限的 capWidth 会漏进小横杠的 x 坐标里；当成非正数处理：留竖线，去掉小横杠。
      const half = Number.isFinite(capWidth) ? Math.max(0, capWidth) / 2 : 0
      return h('g', resolved.map((p) => {
        if (!Number.isFinite(p.px) || !Number.isFinite(p.py) || !Number.isFinite(p.py0))
          return null
        return h('g', { key: p.dataIndex }, [
          h('line', { 'x1': p.px, 'x2': p.px, 'y1': p.py, 'y2': p.py0, 'stroke': color, 'stroke-width': strokeWidth }),
          h('line', { 'x1': p.px - half, 'x2': p.px + half, 'y1': p.py, 'y2': p.py, 'stroke': color, 'stroke-width': strokeWidth }),
          h('line', { 'x1': p.px - half, 'x2': p.px + half, 'y1': p.py0, 'y2': p.py0, 'stroke': color, 'stroke-width': strokeWidth }),
        ])
      }))
    },
  }

  attachSeries(def, 'errorBar', options.series)
  return def
}
