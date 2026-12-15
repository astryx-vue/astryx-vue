// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file resample.ts
 * @input Flattened closed polygons
 * @output Exports the arclength helpers, corner detection and the closed-loop
 *   resamplers the decoder uses to reach a loop's stored node count
 * @position Internal to Lab; the second decoder stage, polygon to n points
 */

import type { Loop, Point } from './types.js'

export function segLengths(poly: Loop): number[] {
  const out: number[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    out.push(Math.hypot(b[0] - a[0], b[1] - a[1]))
  }
  return out
}

export function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0)
}

/**
 * Returns the point at arclength `s` (wrapped) on a closed polygon.
 * `lens` and `total` are optional precomputed edge lengths and their sum.
 */
export function pointOnPoly(
  poly: Loop,
  s: number,
  lens?: number[],
  total?: number,
): Point {
  let edgeLens = lens
  let len = total ?? 0
  if (!edgeLens) {
    edgeLens = segLengths(poly)
    len = sum(edgeLens)
  }
  let rest = ((s % len) + len) % len
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const ln = edgeLens[i]
    if (rest <= ln) {
      const t = ln ? rest / ln : 0
      return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
    }
    rest -= ln
  }
  return [poly[0][0], poly[0][1]]
}

function nearestArclength(poly: Loop, pt: Point): number {
  let bestS = 0
  let bestD2 = Infinity
  let acc = 0
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const ln2 = dx * dx + dy * dy
    let t: number
    let d2: number
    if (ln2 === 0) {
      t = 0
      d2 = (pt[0] - a[0]) * (pt[0] - a[0]) + (pt[1] - a[1]) * (pt[1] - a[1])
    }
    else {
      t = Math.max(
        0,
        Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / ln2),
      )
      const px = a[0] + t * dx
      const py = a[1] + t * dy
      d2 = (pt[0] - px) * (pt[0] - px) + (pt[1] - py) * (pt[1] - py)
    }
    if (d2 < bestD2) {
      bestD2 = d2
      bestS = acc + t * Math.sqrt(ln2)
    }
    acc += Math.sqrt(ln2)
  }
  return bestS
}

function cornerIndices(poly: Loop, thresholdDeg: number): number[] {
  const m = poly.length
  const out: number[] = []
  for (let i = 0; i < m; i++) {
    const p0 = poly[(i - 1 + m) % m]
    const p1 = poly[i]
    const p2 = poly[(i + 1) % m]
    const v1x = p1[0] - p0[0]
    const v1y = p1[1] - p0[1]
    const v2x = p2[0] - p1[0]
    const v2y = p2[1] - p1[1]
    const l1 = Math.hypot(v1x, v1y)
    const l2 = Math.hypot(v2x, v2y)
    if (l1 === 0 || l2 === 0) {
      continue
    }
    const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2)))
    if ((Math.acos(cos) * 180) / Math.PI > thresholdDeg) {
      out.push(i)
    }
  }
  return out
}

function resampleClosed(poly: Loop, n: number, startPt: Point): Loop {
  const lens = segLengths(poly)
  const total = sum(lens)
  const s0 = nearestArclength(poly, startPt)
  const out: Loop = []
  for (let k = 0; k < n; k++) {
    out.push(pointOnPoly(poly, s0 + (k * total) / n, lens, total))
  }
  return out
}

/**
 * Splits `n` nodes over corner-to-corner runs so that the node spacing
 * stays even by arclength. Largest remainder against the ideal counts
 * `n * runLen / total`; an extra node is refused when it would push a
 * run's gap below 0.75 times the nominal step.
 */
export function allocateIntervals(
  runLen: number[],
  total: number,
  n: number,
): number[] {
  const k = runLen.length
  const m = runLen.map(rl => (n * rl) / total)
  const alloc = m.map(mj => Math.max(1, Math.floor(mj)))
  let count = sum(alloc)
  const order: number[] = []
  for (let i = 0; i < k; i++) {
    order.push(i)
  }
  order.sort((u, v) => {
    const fu = m[u] - Math.floor(m[u])
    const fv = m[v] - Math.floor(m[v])
    if (fv !== fu) {
      return fv - fu
    }
    if (m[v] !== m[u]) {
      return m[v] - m[u]
    }
    return u - v
  })
  const guard = 0.75
  while (count < n) {
    let placed = false
    for (let oi = 0; oi < order.length && count < n; oi++) {
      const j = order[oi]
      if (alloc[j] + 1 <= m[j] / guard) {
        alloc[j]++
        count++
        placed = true
      }
    }
    if (!placed) {
      const byLen = order.slice().sort((u, v) => m[v] - m[u])
      let bi = 0
      while (count < n) {
        alloc[byLen[bi % k]]++
        count++
        bi++
      }
    }
  }
  while (count > n) {
    let worst = -1
    let worstExcess = -Infinity
    for (let rj = 0; rj < k; rj++) {
      if (alloc[rj] > 1 && alloc[rj] - m[rj] > worstExcess) {
        worstExcess = alloc[rj] - m[rj]
        worst = rj
      }
    }
    if (worst < 0) {
      break
    }
    alloc[worst]--
    count--
  }
  return alloc
}

/**
 * Resamples a closed polygon to `n` nodes with a node on every corner
 * (polygon indices). The node nearest `startPt` comes first. Without
 * corners, or with more corners than nodes, it samples evenly.
 */
export function resampleClosedCornersWith(
  poly: Loop,
  n: number,
  startPt: Point,
  corners: number[],
): Loop {
  if (!corners.length || corners.length > n) {
    return resampleClosed(poly, n, startPt)
  }
  const lens = segLengths(poly)
  const totalLen = sum(lens)
  const acc = [0]
  for (let i = 0; i < lens.length; i++) {
    acc.push(acc[i] + lens[i])
  }
  const total = acc[acc.length - 1]
  const k = corners.length
  const cS = corners.map(idx => acc[idx])
  const runLen: number[] = []
  for (let j = 0; j < k; j++) {
    const nxt = cS[(j + 1) % k] + (j === k - 1 ? total : 0)
    runLen.push(nxt - cS[j])
  }
  const alloc = allocateIntervals(runLen, total, n)
  const sampled: Array<[number, Point]> = []
  for (let j = 0; j < k; j++) {
    for (let q = 0; q < alloc[j]; q++) {
      const s = cS[j] + (q * runLen[j]) / alloc[j]
      sampled.push([
        ((s % total) + total) % total,
        pointOnPoly(poly, s, lens, totalLen),
      ])
    }
  }
  const s0 = nearestArclength(poly, startPt)
  // On a symmetric loop the start sits midway between two samples, and
  // last-bit float noise in s0 then picks either one. A near-tie (within
  // 1e-9u, far below the step) goes to the smallest sample index, so the
  // rotation is stable.
  const wrapDist = (s: number): number =>
    Math.min(Math.abs(s - s0), total - Math.abs(s - s0))
  let bestD = Infinity
  for (const [s] of sampled) {
    const dd = wrapDist(s)
    if (dd < bestD) {
      bestD = dd
    }
  }
  let best = 0
  for (let i = 0; i < sampled.length; i++) {
    if (wrapDist(sampled[i][0]) <= bestD + 1e-9) {
      best = i
      break
    }
  }
  const out: Loop = []
  for (let i = 0; i < sampled.length; i++) {
    out.push(sampled[(best + i) % sampled.length][1])
  }
  return out
}

/**
 * Resamples an already flattened polygon to `n` nodes, with corners found
 * from adjacent-edge angles above `thresholdDeg`.
 */
export function resampleClosedCorners(
  poly: Loop,
  n: number,
  startPt: Point,
  thresholdDeg: number,
): Loop {
  return resampleClosedCornersWith(
    poly,
    n,
    startPt,
    cornerIndices(poly, thresholdDeg),
  )
}

/** Returns the polygon point nearest the top center of its bounding box. */
export function topCenterStart(poly: Loop): Point {
  const xs = poly.map(p => p[0])
  const ys = poly.map(p => p[1])
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const minY = Math.min(...ys)
  return pointOnPoly(poly, nearestArclength(poly, [cx, minY]))
}

/**
 * Returns polygon indices where the outline turns more than
 * `thresholdDeg` over a fixed arclength stencil of +/- `d`. The stencil
 * measures the sustained turn, so true corners register while
 * quantization wiggles and smooth curves stay below the threshold.
 */
export function stencilCorners(
  poly: Loop,
  lens: number[],
  total: number,
  d: number,
  thresholdDeg: number,
): number[] {
  const m = poly.length
  if (m < 3 || total <= 0) {
    return []
  }
  const reach = Math.min(d, total / 4)
  if (reach <= 0) {
    return []
  }
  const acc = [0]
  for (let i = 0; i < lens.length; i++) {
    acc.push(acc[i] + lens[i])
  }
  const pointAt = (sIn: number): Point => {
    const s = ((sIn % total) + total) % total
    let lo = 0
    let hi = m
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (acc[mid] <= s) {
        lo = mid
      }
      else {
        hi = mid - 1
      }
    }
    const j = Math.min(lo, m - 1)
    const segLen = acc[j + 1] - acc[j]
    const t = segLen === 0 ? 0 : (s - acc[j]) / segLen
    const a = poly[j]
    const b = poly[(j + 1) % m]
    return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
  }
  const out: number[] = []
  for (let k = 0; k < m; k++) {
    const s = acc[k]
    const behind = pointAt(s - reach)
    const ahead = pointAt(s + reach)
    const p = poly[k]
    const v1x = p[0] - behind[0]
    const v1y = p[1] - behind[1]
    const v2x = ahead[0] - p[0]
    const v2y = ahead[1] - p[1]
    const l1 = Math.hypot(v1x, v1y)
    const l2 = Math.hypot(v2x, v2y)
    if (l1 === 0 || l2 === 0) {
      continue
    }
    const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2)))
    if ((Math.acos(cos) * 180) / Math.PI > thresholdDeg) {
      out.push(k)
    }
  }
  return out
}
