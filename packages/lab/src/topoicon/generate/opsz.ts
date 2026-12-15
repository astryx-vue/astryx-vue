// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file opsz.ts
 * @input A render master with its death schedule, and the requested size
 * @output Exports applyOpsz, sizeParams and OpszResult
 * @position Internal to Lab; the size stage of renderIcon
 */

import type { Death, Loop, Surface } from '../format/types.js'
import type { RenderMaster } from './geometry.js'
import type { RenderOptions } from './renderer.js'
import { copyPaint, GRID } from './geometry.js'

// Size (optical size): the death schedule in critical.deaths. A feature is
// dead when its death size_px is above the requested size.

interface SizeParams {
  /** Keep the parts of the 24px drawing (default), or drop the ones under minFeaturePx. */
  keep: boolean
  minFeaturePx: number
}

export function sizeParams(
  opts?: Pick<RenderOptions, 'smallSizeTopology' | 'minFeaturePx'>,
): SizeParams {
  const keep
    = !opts
      || opts.smallSizeTopology === undefined
      || opts.smallSizeTopology === 'keep'
  if (!keep && opts.smallSizeTopology !== 'drop') {
    throw new TypeError('smallSizeTopology must be keep or drop')
  }
  const m: unknown
    = opts && opts.minFeaturePx !== undefined ? opts.minFeaturePx : 1
  if (typeof m !== 'number' || !Number.isFinite(m)) {
    throw new TypeError('minFeaturePx must be a finite number')
  }
  return { keep, minFeaturePx: Math.max(0, m) }
}

export interface OpszResult {
  master: RenderMaster
  dead: Death[]
  kept?: Death[]
  /** The hole loops that survive, by identity. */
  survivingHoles?: Loop[]
}

/**
 * Applies the death schedule. Dead holes and dead island surfaces are
 * omitted. Gap and notch deaths need a boolean merge, so they are reported
 * in warnings and not applied.
 */
export function applyOpsz(
  master: RenderMaster,
  size: number,
  warnings: string[],
  params?: SizeParams,
): OpszResult {
  const critical = master.critical
  const P = params || sizeParams()
  if (!critical || !critical.deaths || !critical.deaths.length) {
    return { master, dead: [], kept: [] }
  }
  if (P.keep) {
    const kept = critical.deaths.filter(
      d => size < GRID && d.size_px * P.minFeaturePx > size,
    )
    if (kept.length) {
      warnings.push(
        `small-size: kept ${kept.length} part(s) under ${P.minFeaturePx}px`,
      )
    }
    return { master, dead: [], kept }
  }
  const deadHoles = new Map<number, Set<number>>()
  const deadSurfaces = new Set<number>()
  const dead: Death[] = []
  const skipped: Death[] = []
  for (const d of critical.deaths) {
    if (!(d.size_px * P.minFeaturePx > size)) {
      continue
    }
    // A feature drawn in the 24px master survives at 24px and above,
    // whatever the death estimate says.
    if (size >= GRID) {
      continue
    }
    if (
      d.kind === 'hole'
      && typeof d.surface === 'number'
      && typeof d.hole === 'number'
    ) {
      let holes = deadHoles.get(d.surface)
      if (!holes) {
        holes = new Set()
        deadHoles.set(d.surface, holes)
      }
      holes.add(d.hole)
      dead.push(d)
    }
    else if (d.kind === 'island' && typeof d.surface === 'number') {
      deadSurfaces.add(d.surface)
      dead.push(d)
    }
    else {
      skipped.push(d)
    }
  }
  for (const d of skipped) {
    warnings.push(
      `opsz: ${d.kind} death at ${d.size_px}px not applied (needs a boolean merge/closure)`,
    )
  }
  if (!dead.length) {
    const allHoles: Loop[] = []
    for (const s of master.surfaces) {
      allHoles.push(...s.holes)
    }
    return { master, dead: [], survivingHoles: allHoles }
  }
  const surfaces: Surface[] = []
  const survivingHoles: Loop[] = []
  master.surfaces.forEach((s, si) => {
    if (deadSurfaces.has(si)) {
      return
    }
    const gone = deadHoles.get(si)
    const holes = gone ? s.holes.filter((_h, hi) => !gone.has(hi)) : s.holes
    survivingHoles.push(...holes)
    const c: Surface = { outer: s.outer, holes }
    copyPaint(s, c)
    surfaces.push(c)
  })
  return { master: { surfaces, critical }, dead, survivingHoles }
}
