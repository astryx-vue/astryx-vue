// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file source.ts
 * @input One decoded icon: its variants as masters and colorings
 * @output Exports the source icon types and resolveMaster
 * @position Internal to Lab; the shapes the renderer reads, and the master
 *   choice for a style, weight and size
 */

import type { WashGeometry } from './emit.js'
import type { RenderMaster } from './geometry.js'
import { GRID } from './geometry.js'

/** One master as the renderer reads it: point loops and deaths as objects. */
export type SourceMaster = RenderMaster

/** A duotone variant: a base master plus the regions that get the wash. */
export interface SourceColoring {
  base?: string
  holes?: boolean[]
  wash_geometry?: WashGeometry | null
}

export type SourceVariant = SourceMaster | SourceColoring

/** One decoded icon: `{variants}` or a bare variants map. */
export type SourceIcon
  = | { variants: Readonly<Record<string, SourceVariant>> }
    | Readonly<Record<string, SourceVariant>>

export function isMasterVariant(v: SourceVariant | undefined): v is SourceMaster {
  return !!v && Array.isArray((v as Partial<SourceMaster>).surfaces)
}

export function variantsOf(icon: SourceIcon): Readonly<Record<string, SourceVariant>> {
  const wrapped = (icon as { variants?: Record<string, SourceVariant> }).variants
  return wrapped || (icon as Record<string, SourceVariant>)
}

export interface MasterRequest {
  style?: string
  weight?: number
  size?: number
}

export interface ResolvedMaster {
  variant: string
  /** Weight offset, in units, from the chosen master to the request. */
  weight: number
  exact: boolean
}

/**
 * Picks the variant for a request: the exact master at that coordinate when
 * one exists, else the nearest master in weight of the same style that has
 * topology, with the weight offset that reaches the requested weight.
 * @param icon the source icon
 * @param request the requested style, weight and size
 * @param strokeForWeight stroke in 24u units for a weight (default: 2u at 500, 0.25u per 100)
 */
export function resolveMaster(
  icon: SourceIcon,
  request: MasterRequest,
  strokeForWeight?: (weight: number) => number,
): ResolvedMaster {
  const style = request.style || 'outline'
  const weight = request.weight || 500
  const size = request.size || GRID
  const stroke = strokeForWeight || ((w: number) => 2 + (w - 500) * 0.0025)
  const variants = variantsOf(icon)
  let best: (ResolvedMaster & { d: number }) | null = null
  for (const key of Object.keys(variants)) {
    const v = variants[key]
    if (!isMasterVariant(v)) {
      continue
    }
    if (key !== style && key.split(/[@/]/)[0] !== style) {
      continue
    }
    const ax = v.axes || {}
    const w = ax.weight || 500
    const s = ax.size || GRID
    if (w === weight && s === size) {
      best = { variant: key, weight: 0, exact: !!v.exact, d: -1 }
      continue
    }
    // A master with exact data only cannot generate.
    if (!v.surfaces.length) {
      continue
    }
    const dist = Math.abs(w - weight) + Math.abs(s - size) * 10
    if (!best || (best.d >= 0 && dist < best.d)) {
      best = {
        variant: key,
        weight: (stroke(weight) - stroke(w)) / 2,
        exact: false,
        d: dist,
      }
    }
  }
  if (!best) {
    return { variant: 'outline', weight: 0, exact: false }
  }
  return { variant: best.variant, weight: best.weight, exact: best.exact }
}
