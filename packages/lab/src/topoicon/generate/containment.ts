// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file containment.ts
 * @input A render master after weight, size and matrix, and the requested size
 * @output Exports containMaster, liveAreaMatrix, liveAreaFactor and their
 *   result types
 * @position Internal to Lab; the last geometric stages of renderIcon
 */

import type { RenderMaster } from './geometry.js'
import { masterBounds } from './geometry.js'

// Containment and pixel precision: the last geometric stage.

/** A shrink below this scale flags the variant for its drawn master. */
const CONTAIN_MIN_SCALE = 0.92

/**
 * Places [lo, hi] inside [m, 24 - m] on one axis. With snapOn, the edge
 * nearer the frame moves onto the pixel grid (at most half a pixel), and the
 * far edge is trimmed or grown by at most a quarter pixel so that it does
 * not end in a faint sliver.
 * @param lo the low edge
 * @param hi the high edge
 * @param m the margin from the frame
 * @param px one pixel at the target size, in units
 * @param snapOn whether the near edge snaps to the pixel grid
 */
function containAxis(
  lo: number,
  hi: number,
  m: number,
  px: number,
  snapOn: boolean,
): [number, number] {
  if (lo < m) {
    hi += m - lo
    lo = m
  }
  if (hi > 24 - m) {
    lo -= hi - (24 - m)
    hi = 24 - m
  }
  if (!snapOn) {
    return [lo, hi]
  }
  const nearLo = lo - m <= 24 - m - hi
  const edge = nearLo ? lo : hi
  const snap = Math.round(edge / px) * px - edge
  if (
    Math.abs(snap) <= px / 2 + 1e-9
    && lo + snap >= m - 1e-9
    && hi + snap <= 24 - m + 1e-9
  ) {
    lo += snap
    hi += snap
  }
  const far = nearLo ? hi : lo
  const f = far / px - Math.floor(far / px + 1e-9)
  let trim = 0
  if (nearLo) {
    if (f > 1e-6 && f < 0.25) {
      trim = -f * px
    }
    else if (f > 0.75 && hi + (1 - f) * px <= 24 - m + 1e-9) {
      trim = (1 - f) * px
    }
    hi += trim
  }
  else {
    if (f > 0.75) {
      trim = (1 - f) * px
    }
    else if (f > 1e-6 && f < 0.25 && lo - f * px >= m - 1e-9) {
      trim = -f * px
    }
    lo += trim
  }
  return [lo, hi]
}

/** Maps [a0, a1] onto [b0, b1]: `[scale, shift]`. */
function axisMap(
  a0: number,
  a1: number,
  b0: number,
  b1: number,
): [number, number] {
  const k = a1 - a0 > 1e-9 ? (b1 - b0) / (a1 - a0) : 1
  return [k, b0 - a0 * k]
}

/** Live-area growth by size (px), measured on drawn small masters. */
const LIVE_AREA: Array<[number, number]> = [
  [12, 1.2],
  [16, 1.143],
  [20, 1.111],
  [24, 1],
]

/** Growth of the live area at a size: linear between the measured sizes, 1 at 24px and above. */
export function liveAreaFactor(size: number): number {
  if (size <= LIVE_AREA[0][0]) {
    return LIVE_AREA[0][1]
  }
  for (let i = 1; i < LIVE_AREA.length; i++) {
    const a = LIVE_AREA[i - 1]
    const b = LIVE_AREA[i]
    if (size <= b[0]) {
      return a[1] + ((b[1] - a[1]) * (size - a[0])) / (b[0] - a[0])
    }
  }
  return 1
}

export type LiveAreaMode = 'uniform' | 'short-axis'

export interface LiveArea {
  matrix: number[] | null
  factor: number
  scale?: [number, number]
}

export function liveAreaMatrix(
  master: RenderMaster,
  size: number,
  mode: LiveAreaMode,
  margin: number,
): LiveArea {
  const f = liveAreaFactor(size)
  if (f <= 1) {
    return { matrix: null, factor: 1 }
  }
  const b = masterBounds(master)
  const room = 24 - 2 * margin
  const w = Math.max(b[2] - b[0], 1e-9)
  const h = Math.max(b[3] - b[1], 1e-9)
  let kx = Math.min(f, room / w)
  let ky = Math.min(f, room / h)
  if (mode !== 'short-axis') {
    kx = ky = Math.min(kx, ky)
  }
  const cx = (b[0] + b[2]) / 2
  const cy = (b[1] + b[3]) / 2
  // Grow about the centre of the glyph. Containment then moves it inside.
  return {
    matrix: [kx, 0, 0, ky, cx * (1 - kx), cy * (1 - ky)],
    factor: f,
    scale: [kx, ky],
  }
}

export interface Containment {
  matrix: number[] | null
  scale: number
  axisScale: [number, number]
  shift: [number, number]
  flag: string | null
}

/**
 * The matrix that keeps the ink inside the frame minus `margin`: move it in
 * when it fits, else scale it about its centre. Below 24px, or with
 * `pixelSnap`, it also aligns the outer edges with the pixel grid.
 */
export function containMaster(
  master: RenderMaster,
  size: number,
  margin: number,
  pixelSnap?: boolean,
): Containment {
  const b = masterBounds(master)
  const px = 24 / size
  // At 24px the grid is the drawn masters' own grid: snap only on request.
  const snapOn = pixelSnap === undefined ? size < 24 : !!pixelSnap
  const room = 24 - 2 * margin
  const w = b[2] - b[0]
  const h = b[3] - b[1]
  const k = Math.min(1, room / Math.max(w, 1e-9), room / Math.max(h, 1e-9))
  const cx = (b[0] + b[2]) / 2
  const cy = (b[1] + b[3]) / 2
  const x = containAxis(cx - (w * k) / 2, cx + (w * k) / 2, margin, px, snapOn)
  const y = containAxis(cy - (h * k) / 2, cy + (h * k) / 2, margin, px, snapOn)
  const mx = axisMap(b[0], b[2], x[0], x[1])
  const my = axisMap(b[1], b[3], y[0], y[1])
  const moved
    = Math.abs(mx[0] - 1) > 1e-9
      || Math.abs(my[0] - 1) > 1e-9
      || Math.abs(mx[1]) > 1e-9
      || Math.abs(my[1]) > 1e-9
  return {
    matrix: moved ? [mx[0], 0, 0, my[0], mx[1], my[1]] : null,
    scale: k,
    axisScale: [mx[0], my[0]],
    shift: [mx[1], my[1]],
    flag:
      k < CONTAIN_MIN_SCALE
        ? `containment: shrunk to ${k.toFixed(3)} to fit the safe area; ship the drawn master`
        : null,
  }
}
