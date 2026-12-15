// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file flatten.ts
 * @input Loop records: integer Bezier segments from core.ts parse()
 * @output Exports flattenLoop, flattenLoopWithEnds, segmentJoinCorners and
 *   FlattenedLoop
 * @position Internal to Lab; the first decoder stage, Bezier segments to a
 *   polygon
 */

import type { Loop, LoopRecord, Point, SegmentVerb } from './types.js'
import { VERBS } from './core.js'

const VERB_LINE = VERBS.line
const VERB_QUAD = VERBS.quad
/** The encoder's flatten tolerance, in SVG units. */
const FLATTEN_TOL = 0.05

/** A flattened loop and the polygon index of each segment end. */
export interface FlattenedLoop {
  poly: Loop
  ends: number[]
}

function flattenQuad(
  p0: Point,
  p1: Point,
  p2: Point,
  tol: number,
  out: Point[],
): void {
  // De Casteljau subdivision until the control point is within tol of the chord.
  const dx = p2[0] - p0[0]
  const dy = p2[1] - p0[1]
  const ln2 = dx * dx + dy * dy
  let dist: number
  if (ln2 === 0) {
    dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1])
  }
  else {
    const t = Math.max(
      0,
      Math.min(1, ((p1[0] - p0[0]) * dx + (p1[1] - p0[1]) * dy) / ln2),
    )
    dist = Math.hypot(p1[0] - (p0[0] + t * dx), p1[1] - (p0[1] + t * dy))
  }
  if (dist <= tol) {
    out.push([p2[0], p2[1]])
    return
  }
  const mx01: Point = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]
  const mx12: Point = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]
  const mid: Point = [(mx01[0] + mx12[0]) / 2, (mx01[1] + mx12[1]) / 2]
  flattenQuad(p0, mx01, mid, tol, out)
  flattenQuad(mid, mx12, p2, tol, out)
}

function flattenCubic(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  tol: number,
  out: Point[],
): void {
  const dx = p3[0] - p0[0]
  const dy = p3[1] - p0[1]
  const ln2 = dx * dx + dy * dy
  const dist = (px: number, py: number): number => {
    if (ln2 === 0) {
      return Math.hypot(px - p0[0], py - p0[1])
    }
    const t = Math.max(
      0,
      Math.min(1, ((px - p0[0]) * dx + (py - p0[1]) * dy) / ln2),
    )
    return Math.hypot(px - (p0[0] + t * dx), py - (p0[1] + t * dy))
  }
  if (Math.max(dist(p1[0], p1[1]), dist(p2[0], p2[1])) <= tol) {
    out.push([p3[0], p3[1]])
    return
  }
  const m01: Point = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]
  const m12: Point = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]
  const m23: Point = [(p2[0] + p3[0]) / 2, (p2[1] + p3[1]) / 2]
  const m012: Point = [(m01[0] + m12[0]) / 2, (m01[1] + m12[1]) / 2]
  const m123: Point = [(m12[0] + m23[0]) / 2, (m12[1] + m23[1]) / 2]
  const mid: Point = [(m012[0] + m123[0]) / 2, (m012[1] + m123[1]) / 2]
  flattenCubic(p0, m01, m012, mid, tol, out)
  flattenCubic(mid, m123, m23, p3, tol, out)
}

/**
 * Flattens a loop record (integer grid units) to a float polygon and
 * records the polygon index of each segment end. A duplicated closing
 * point drops; the closing join then has index 0.
 */
export function flattenLoopWithEnds(
  loop: LoopRecord,
  quant?: number,
): FlattenedLoop {
  // Divide by quant once per point, after the integer read.
  const q = quant || 10
  const s0: Point = [loop.start[0] / q, loop.start[1] / q]
  const out: Point[] = [[s0[0], s0[1]]]
  const ends: number[] = []
  let cur: Point = [s0[0], s0[1]]
  for (const [verb, rawPts] of loop.segments) {
    const pts = rawPts.map((p): Point => [p[0] / q, p[1] / q])
    if (verb === VERB_LINE) {
      out.push([pts[0][0], pts[0][1]])
      cur = pts[0]
    }
    else if (verb === VERB_QUAD) {
      flattenQuad(cur, pts[0], pts[1], FLATTEN_TOL, out)
      cur = pts[1]
    }
    else {
      flattenCubic(cur, pts[0], pts[1], pts[2], FLATTEN_TOL, out)
      cur = pts[2]
    }
    ends.push(out.length - 1)
  }
  if (out.length > 1) {
    const f = out[0]
    const l = out[out.length - 1]
    if (f[0] === l[0] && f[1] === l[1]) {
      out.pop()
      ends[ends.length - 1] = 0
    }
  }
  return { poly: out, ends }
}

/** Flattens a loop record to a float polygon. */
export function flattenLoop(loop: LoopRecord, quant?: number): Loop {
  return flattenLoopWithEnds(loop, quant).poly
}

function segTangents(
  verb: SegmentVerb,
  startPt: Point,
  pts: Point[],
): [Point, Point] | null {
  const chord = (): Point => {
    const e = pts[pts.length - 1]
    return [e[0] - startPt[0], e[1] - startPt[1]]
  }
  const nonzero = (t: Point): boolean => t[0] !== 0 || t[1] !== 0
  let st: Point
  let et: Point
  if (verb === VERB_LINE) {
    st = chord()
    et = st
  }
  else if (verb === VERB_QUAD) {
    st = [pts[0][0] - startPt[0], pts[0][1] - startPt[1]]
    if (!nonzero(st)) {
      st = chord()
    }
    et = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]]
    if (!nonzero(et)) {
      et = chord()
    }
  }
  else {
    st = [pts[0][0] - startPt[0], pts[0][1] - startPt[1]]
    if (!nonzero(st)) {
      st = [pts[1][0] - startPt[0], pts[1][1] - startPt[1]]
    }
    if (!nonzero(st)) {
      st = chord()
    }
    et = [pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]]
    if (!nonzero(et)) {
      et = [pts[2][0] - pts[0][0], pts[2][1] - pts[0][1]]
    }
    if (!nonzero(et)) {
      et = chord()
    }
  }
  if (!nonzero(st) || !nonzero(et)) {
    return null
  }
  return [st, et]
}

/**
 * Returns the sorted polygon indices of segment joins that turn more than
 * `thresholdDeg`. The angle comes from the analytic segment tangents, not
 * from the flattened polygon: the short flatten edges turn quantization
 * noise into false corners, but control points about 1u apart do not.
 */
export function segmentJoinCorners(
  loop: LoopRecord,
  ends: number[],
  thresholdDeg: number,
): number[] {
  const segs = loop.segments
  const m = segs.length
  if (m < 2) {
    return []
  }
  const tang: Array<[Point, Point] | null> = []
  let cur = loop.start
  for (let k = 0; k < m; k++) {
    tang.push(segTangents(segs[k][0], cur, segs[k][1]))
    cur = segs[k][1][segs[k][1].length - 1]
  }
  const out: number[] = []
  for (let j = 0; j < m; j++) {
    const nxt = (j + 1) % m
    const tEnd = tang[j]?.[1] ?? null
    const tStart = tang[nxt]?.[0] ?? null
    if (!tEnd || !tStart) {
      continue
    }
    const l1 = Math.hypot(tEnd[0], tEnd[1])
    const l2 = Math.hypot(tStart[0], tStart[1])
    if (l1 === 0 || l2 === 0) {
      continue
    }
    const cos = Math.max(
      -1,
      Math.min(1, (tEnd[0] * tStart[0] + tEnd[1] * tStart[1]) / (l1 * l2)),
    )
    if ((Math.acos(cos) * 180) / Math.PI > thresholdDeg) {
      out.push(ends[j])
    }
  }
  out.sort((a, b) => a - b)
  return out.filter((v, i) => i === 0 || v !== out[i - 1])
}
