import type { CurveFactory } from 'd3-shape'
import type { ResolvedPoint, SeriesContext } from '../types.js'
import { curveLinear, curveMonotoneX, curveNatural, curveStep, line as d3Line } from 'd3-shape'
import { xPixel } from '../utils.js'

/**
 * `line()` 和 `trendLine()` 共用的点位与路径算法，两者摆点、连线的方式一致。
 */

const CURVES: Record<string, CurveFactory> = {
  linear: curveLinear,
  monotone: curveMonotoneX,
  natural: curveNatural,
  step: curveStep,
}

export type CurveType = 'linear' | 'monotone' | 'natural' | 'step'

/** 两个坐标都有限的点才画得出来。 */
export function isFinitePoint(p: ResolvedPoint): boolean {
  return Number.isFinite(p.px) && Number.isFinite(p.py)
}

/**
 * 每行数据一个点。缺失值和非有限值的 `py` 是 NaN，连线时会跳过它。
 */
export function resolveLinePoints(ctx: SeriesContext, dataKey: string): ResolvedPoint[] {
  const { data, xKey, xScale, yScale } = ctx
  const points: ResolvedPoint[] = []
  for (let i = 0; i < data.length; i++) {
    const d = data[i]
    const raw = d[dataKey]
    const v = typeof raw === 'number' && Number.isFinite(raw) ? raw : Number.NaN
    points.push({
      px: xPixel(d, xKey, xScale),
      py: yScale(v),
      py0: yScale(0),
      dataIndex: i,
    })
  }
  return points
}

/** 按数据行顺序穿过能画的点的 SVG 路径。画不出来的点在那里断开。 */
export function linePath(points: ResolvedPoint[], curve: CurveType): string {
  const pathGen = d3Line<ResolvedPoint>()
    .defined(isFinitePoint)
    .x(d => d.px)
    .y(d => d.py)
    .curve(CURVES[curve] ?? curveLinear)
  return pathGen(points) ?? ''
}
