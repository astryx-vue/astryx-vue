import type { ChartPointerEvent, ResolvedPoint } from './types.js'

export type NearestX = (x: number) => ChartPointerEvent['nearest']

/** 返回第一个不小于 `x` 的下标。 */
function lowerBound(xs: Float64Array, x: number): number {
  let lo = 0
  let hi = xs.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (xs[mid]! < x)
      lo = mid + 1
    else
      hi = mid
  }
  return lo
}

/** 图表的最近 x 规则：在最小水平距离下，取扫描顺序最靠前的点。 */
export function scanNearestX(
  resolved: ReadonlyMap<string, readonly ResolvedPoint[]>,
  x: number,
): ChartPointerEvent['nearest'] {
  let nearest: ChartPointerEvent['nearest'] = null
  let best = Number.POSITIVE_INFINITY
  for (const [seriesKey, points] of resolved) {
    for (const p of points) {
      const distance = Math.abs(p.px - x)
      if (distance < best) {
        best = distance
        nearest = { ...p, seriesKey }
      }
    }
  }
  return nearest
}

/**
 * 布局至少达到这个点数时才在空闲时间构建排序索引。
 * 小于该阈值时直接线性扫描开销足够低。
 */
export const INDEX_MIN_POINTS = 1000

/** 判断布局总点数是否达到需要构建索引的阈值。 */
export function needsIndex(
  resolved: ReadonlyMap<string, readonly ResolvedPoint[]>,
): boolean {
  let count = 0
  for (const points of resolved.values())
    count += points.length
  return count >= INDEX_MIN_POINTS
}

/**
 * 预先排序去重所有有限 x 坐标并记录扫描序秩数组。
 * 等距时按系列顺序再按点顺序取先到者；非有限 x 的点永远不会被选中。
 */
export function buildNearestX(
  resolved: ReadonlyMap<string, readonly ResolvedPoint[]>,
): NearestX {
  const found: number[] = []
  for (const points of resolved.values()) {
    for (const p of points) {
      if (Number.isFinite(p.px))
        found.push(p.px)
    }
  }
  const all = Float64Array.from(found).sort()
  const xs = all.filter((px, i) => i === 0 || px !== all[i - 1])
  // 每个去重 x 仅保留扫描顺序中第一个落在该处的点及其秩。
  const owners: [rank: number, point: ResolvedPoint, seriesKey: string][] = Array.from({ length: xs.length })
  let rank = 0
  for (const [seriesKey, points] of resolved) {
    let slot = 0
    for (const p of points) {
      if (Number.isFinite(p.px)) {
        // 已按 x 排序的系列通常直接命中当前槽或下一槽。
        if (xs[slot] !== p.px)
          slot = xs[slot + 1] === p.px ? slot + 1 : lowerBound(xs, p.px)
        owners[slot] ??= [rank++, p, seriesKey]
      }
    }
  }

  return (x) => {
    const at = lowerBound(xs, x)
    const leftDist = at > 0 ? Math.abs(xs[at - 1]! - x) : Number.POSITIVE_INFINITY
    const rightDist = at < xs.length ? Math.abs(xs[at]! - x) : Number.POSITIVE_INFINITY
    const best = Math.min(leftDist, rightDist)
    // 线性扫描从 Infinity 起步且仅接受更小距离，因此 NaN 或无穷距离不返回点。
    if (!(best < Number.POSITIVE_INFINITY))
      return null
    let win = owners[leftDist === best ? at - 1 : at]!
    // 浮点舍入可能让多个相邻 x 与目标距离相等，向两侧扫完所有等距项并取秩最小者。
    for (let j = at - 1; j >= 0 && Math.abs(xs[j]! - x) === best; j--) {
      if (owners[j]![0] < win[0])
        win = owners[j]!
    }
    for (let j = at; j < xs.length && Math.abs(xs[j]! - x) === best; j++) {
      if (owners[j]![0] < win[0])
        win = owners[j]!
    }
    return { ...win[1], seriesKey: win[2] }
  }
}
