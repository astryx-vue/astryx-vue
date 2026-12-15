// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file weight.ts
 * @input A render master with its critical values, and the requested weight
 * @output Exports applyWeight, WeightRequest and WeightResult
 * @position Internal to Lab; the weight stage of renderIcon
 *
 * The total delta is the weight plus the size compensation below 24px,
 * capped by the critical values. An offset that fails or erodes most of the
 * ink backs off by halves before the master renders unweighted.
 */

import type { RenderMaster } from './geometry.js'
import type { FilledRule } from './offset.js'
import { GRID, inkArea } from './geometry.js'
import { FILLED_RULE, offsetMaster } from './offset.js'

/** Stay 2% inside the topology cap. */
const CAP_MARGIN = 0.98

/** What the weight stage reads from a render request. */
export interface WeightRequest {
  /** Weight change in SVG units; positive is bolder. */
  weight: number
  /** Size in px; below 24px the size compensation adds to the weight. */
  size: number
  variant: string
  protectDots?: boolean
  filledRule?: Readonly<FilledRule> | null
}

/** The weighted master and the delta that was applied. */
export interface WeightResult {
  master: RenderMaster
  /** The offset delta that was applied, in units. */
  delta: number
  deltaRequested: number
  deltaCapped: boolean
  capReason: string | null
}

/**
 * Offsets a master for the requested weight. A master without critical
 * values stays as it is, with a warning when a weight or small size asked
 * for a change.
 */
export function applyWeight(
  master: RenderMaster,
  request: WeightRequest,
  warnings: string[],
): WeightResult {
  const { weight, size, variant } = request
  const critical = master.critical
  let weighted = master
  let deltaRequested = 0
  let delta = 0
  let deltaCapped = false
  let capReason: string | null = null
  if (critical) {
    let comp = 0
    if (size < GRID && typeof critical.delta_predicted_u === 'number') {
      comp = critical.delta_predicted_u
    }
    deltaRequested = weight + comp
    delta = deltaRequested
    if (typeof critical.delta_max_u === 'number' && delta > 0) {
      const hard = critical.delta_max_u * CAP_MARGIN
      if (delta > hard) {
        delta = hard
        deltaCapped = true
        capReason
          = `delta_max_u (${critical.delta_max_u}u, ${critical.delta_binding || 'topology'}-bound)`
      }
    }
    // The visibility cap is the 16px value; it applies at 16px and below.
    if (typeof critical.delta_vis_u === 'number' && delta > 0 && size <= 16) {
      if (delta > critical.delta_vis_u) {
        delta = critical.delta_vis_u
        deltaCapped = true
        capReason
          = `delta_vis_u (${critical.delta_vis_u}u, 16px visibility)`
      }
    }
    // There is no stored erosion bound. Past -1u thin bands vanish, and the
    // collapse fallback takes over anyway.
    if (delta < -1) {
      delta = -1
      deltaCapped = true
      capReason = 'negative-weight floor (-1u; no stored erosion bound)'
    }
    const filledRule
      = request.filledRule !== undefined
        ? request.filledRule
        : /filled/.test(variant)
          ? FILLED_RULE
          : null
    if (delta !== 0) {
      let attempt = delta
      let applied: RenderMaster | null = null
      let lastReason: string | null = null
      const baseArea = inkArea(master)
      for (let tries = 0; tries < 7 && applied === null; tries++) {
        const res = offsetMaster(master, attempt, request.protectDots, filledRule)
        if (res.master) {
          // An erosion that removes most of the ink is a collapse, not a
          // lighter weight: back off.
          if (
            attempt < 0
            && baseArea > 0
            && inkArea(res.master) < 0.2 * baseArea
          ) {
            lastReason
              = `erosion to delta ${attempt} would remove >80% of the ink`
            attempt /= 2
            continue
          }
          applied = res.master
        }
        else {
          lastReason = res.reason
          attempt /= 2
        }
      }
      if (applied) {
        if (attempt !== delta) {
          warnings.push(
            `weight offset fell back from ${delta.toFixed(3)}u to ${attempt.toFixed(3)}u (${lastReason})`,
          )
          delta = attempt
          deltaCapped = true
          capReason = capReason || `offset validity (${lastReason})`
        }
        weighted = applied
      }
      else {
        warnings.push(
          `weight offset failed even at small delta (${lastReason}); rendered unweighted`,
        )
        delta = 0
        deltaCapped = true
        capReason = 'offset failed; rendered unweighted'
      }
    }
    if (deltaCapped && delta !== deltaRequested) {
      warnings.push(
        `weight delta clamped: requested ${deltaRequested.toFixed(3)}u, applied ${delta.toFixed(3)}u (${capReason})`,
      )
    }
  }
  else if (weight !== 0 || size < GRID) {
    warnings.push(
      'no critical data for this variant: weight/size transforms skipped, full master rendered',
    )
  }
  return { master: weighted, delta, deltaRequested, deltaCapped, capReason }
}
