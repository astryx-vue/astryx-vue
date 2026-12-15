// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file renderer.ts
 * @input One icon of a decoded model, plus variant, weight, size,
 *   transform and colours
 * @output Exports renderIcon, resolveMaster and the stage internals
 * @position Internal to Lab; the single render path of topoicon
 *
 * renderIcon treats weight and size as data transforms, in this order:
 * select the master, offset for weight (weight.ts), drop features that die
 * at the size (opsz.ts), apply the matrix, grow the live area and contain
 * (containment.ts), then emit SVG.
 */

import type { Death, ExactPath, IconColors, Loop } from '../format/types.js'
import type { Containment, LiveArea, LiveAreaMode } from './containment.js'
import type { Bounds, RenderMaster } from './geometry.js'
import type { FilledRule } from './offset.js'
import type { SourceColoring, SourceIcon, SourceMaster, SourceVariant } from './source.js'
import { exactPaths } from '../format/core.js'
import { containMaster, liveAreaMatrix } from './containment.js'
import {
  DEFAULT_INK,
  DEFAULT_SECONDARY,
  DEFAULT_WASH,
  DEFAULT_WASH_OPACITY,
  emitPaths,
  normalizeWashGeometry,
  svgOpen,
} from './emit.js'
import { applyMatrix, applyMatrixToLoop, checkMatrix, GRID, masterBounds } from './geometry.js'
import { applyOpsz, sizeParams } from './opsz.js'
import { isMasterVariant, variantsOf } from './source.js'
import { applyWeight } from './weight.js'

export { containMaster, liveAreaFactor, liveAreaMatrix } from './containment.js'
export type { Containment, LiveArea, LiveAreaMode } from './containment.js'
export { loopsToD, normalizeWashGeometry } from './emit.js'
export type { WashGeometry } from './emit.js'
export {
  applyMatrix,
  centroid,
  cleanLoop,
  cloneMaster,
  firstCrossing,
  inkArea,
  loopArea,
  loopSelfIntersects,
  masterBounds,
  signedArea,
} from './geometry.js'
export type { Bounds, MasterAxes, RenderMaster } from './geometry.js'
export { FILLED_RULE, holeRole, isDot, offsetLoop, offsetMaster } from './offset.js'
export type { FilledRule, HoleRole, OffsetResult } from './offset.js'
export { applyOpsz } from './opsz.js'
export type { OpszResult } from './opsz.js'
export { resolveMaster } from './source.js'
export type {
  MasterRequest,
  ResolvedMaster,
  SourceColoring,
  SourceIcon,
  SourceMaster,
  SourceVariant,
} from './source.js'

/** The default colours of a render. */
export const defaults = {
  ink: DEFAULT_INK,
  wash: DEFAULT_WASH,
  washOpacity: DEFAULT_WASH_OPACITY,
}

/** Options of {@link renderIcon}. */
export interface RenderOptions {
  /**
   * `outline`, `filled`, `duotone` or any other variant the icon ships.
   * Other variants render as plain masters. A variant that the icon does
   * not ship falls back to outline, with a warning.
   */
  variant?: string
  /** One decoded icon (from the decoder's `decodeIcon`), or a bare variants map. */
  icon: SourceIcon
  /** Weight change in SVG units (offset delta; positive is bolder), capped by the critical values. */
  weight?: number
  /** Size in px. It drives the death schedule and the size compensation below 24px. */
  size?: number
  /** `keep` (default) keeps the parts of the 24px drawing; `drop` deletes the parts under minFeaturePx. */
  smallSizeTopology?: 'keep' | 'drop'
  /** The readable floor, in px. Default 1. */
  minFeaturePx?: number
  /** Affine matrix `[a, b, c, d, e, f]` applied after weight and size. */
  transform?: readonly number[] | null
  /** Keep dots the same size when the weight changes. Default true. */
  protectDots?: boolean
  colors?: IconColors
  /** Accessible name. Without a title the svg is decorative. */
  title?: string
  /** How a filled glyph changes weight. Default: FILLED_RULE for `filled` variants. */
  filledRule?: Readonly<FilledRule> | null
  /** Small-size live-area growth: `uniform` (default), `short-axis`, or false. */
  liveArea?: LiveAreaMode | false
  /** Margin of the safe area, in units. Default 0. */
  safeMargin?: number
  /** False turns containment off (for tooling). */
  containment?: boolean
  /** Snap the outer edges to the pixel grid. Default: below 24px. */
  pixelSnap?: boolean
}

/** The result of {@link renderIcon}. */
export interface RenderResult {
  /** The full `<svg>` string. */
  svg: string
  /** Set when an exact master rendered its stored paths. */
  exact?: boolean
  bounds?: Bounds | null
  containment?: Containment | null
  liveArea?: LiveArea | null
  /** Every fallback, clamp and death that was not applied. */
  warnings: string[]
  variant: string
  requestedVariant: string
  size: number
  weight: number
  /** The offset delta that was applied, in units. */
  delta: number
  deltaRequested: number
  deltaCapped: boolean
  capReason: string | null
  deadFeatures: Death[]
  keptParts?: Death[]
  surfaces: number
  holes: number
}

function exactResult(
  master: SourceMaster & { exact: ExactPath[] },
  size: number,
  opts: RenderOptions,
  warnings: string[],
  variant: string,
  requestedVariant: string,
  weight: number,
): RenderResult {
  let paths = exactPaths(master.exact, opts.colors)
  const m = opts.transform
  if (m) {
    checkMatrix(m)
    paths = `<g transform="matrix(${m.join(' ')})">${paths}</g>`
  }
  return {
    svg:
      `${svgOpen(size, opts, (master.axes && master.axes.size) || GRID)
      + paths
      }</svg>`,
    exact: true,
    warnings,
    variant,
    requestedVariant,
    size,
    weight,
    delta: 0,
    deltaRequested: 0,
    deltaCapped: false,
    capReason: null,
    deadFeatures: [],
    surfaces: master.surfaces.length,
    holes: holeCount(master),
  }
}

function holeCount(master: Pick<RenderMaster, 'surfaces'>): number {
  let n = 0
  for (const s of master.surfaces) {
    n += s.holes.length
  }
  return n
}

/**
 * Renders one icon to an SVG string.
 *
 * A master without critical values gets no weight or size transform: the
 * full master renders, and the matrix still applies.
 * @throws {TypeError} for an invalid size, weight or icon
 * @throws {RangeError} for a degenerate transform matrix
 * @throws {Error} when the icon has no usable master
 */
export function renderIcon(opts: RenderOptions): RenderResult {
  const warnings: string[] = []
  let variant = opts.variant || 'outline'
  const size: unknown = opts.size === undefined ? GRID : opts.size
  const weight: unknown = opts.weight === undefined ? 0 : opts.weight
  if (typeof size !== 'number' || !Number.isFinite(size) || size <= 0) {
    throw new TypeError('size must be a positive finite number of px')
  }
  if (typeof weight !== 'number' || !Number.isFinite(weight)) {
    throw new TypeError('weight must be a finite number (SVG units)')
  }
  const colors = opts.colors || {}
  const ink = colors.ink || DEFAULT_INK
  const wash = colors.wash || DEFAULT_WASH
  const washOpacity
    = colors.washOpacity === undefined
      ? DEFAULT_WASH_OPACITY
      : colors.washOpacity

  const icon: unknown = opts.icon
  if (!icon || typeof icon !== 'object') {
    throw new TypeError('icon is required: one icon\'s data from the model')
  }
  const variants: unknown = variantsOf(icon as SourceIcon)
  if (!variants || typeof variants !== 'object') {
    throw new TypeError('icon has no variants map')
  }
  const variantMap = variants as Readonly<Record<string, SourceVariant>>

  // (a) Select the master or coloring.
  const requestedVariant = variant
  let coloring: SourceColoring | null = null
  let source: SourceVariant | undefined = variantMap[variant]
  if (!source) {
    warnings.push(`icon has no ${variant} variant; fell back to outline`)
    variant = 'outline'
    source = variantMap.outline
  }
  else if (variant === 'duotone') {
    coloring = isMasterVariant(source) ? {} : source
    const baseName = coloring.base || 'outline'
    source = variantMap[baseName] || variantMap.outline
    if (!source) {
      throw new Error(
        `duotone base "${baseName}" not found and no outline master to fall back to`,
      )
    }
    if (!variantMap[baseName]) {
      warnings.push(
        `duotone base "${baseName}" missing; fell back to outline master`,
      )
    }
  }
  if (!isMasterVariant(source)) {
    throw new Error('icon has no usable outline master to render')
  }

  // (a') A master stored exactly renders its source paths unchanged at its
  // own coordinate: no weight change, its own size.
  if (!coloring && source.exact && source.exact.length) {
    const exactSource = source as SourceMaster & { exact: ExactPath[] }
    const ownSize
      = !source.axes || !source.axes.size || source.axes.size === size
    const canGenerate = source.surfaces.length > 0
    if ((weight === 0 && ownSize) || !canGenerate) {
      if (!canGenerate && (weight !== 0 || !ownSize)) {
        warnings.push(
          'master has exact data but no topology; rendered unchanged (resolve the request to an anchor master to generate)',
        )
      }
      return exactResult(
        exactSource,
        size,
        opts,
        warnings,
        variant,
        requestedVariant,
        weight,
      )
    }
  }
  // No stage changes a loop in place, so the master can share the glyph's loops.
  let master: RenderMaster = {
    surfaces: source.surfaces,
    critical: source.critical || null,
  }
  const critical = master.critical
  // (b) Weight: total delta = weight + size compensation, capped by the
  // critical values.
  const weighted = applyWeight(master, {
    weight,
    size,
    variant,
    protectDots: opts.protectDots,
    filledRule: opts.filledRule,
  }, warnings)
  master = weighted.master
  const { delta, deltaRequested, deltaCapped, capReason } = weighted

  // The wash bits index the original holes, so the wash is selected after
  // the weight and before the size stage. It uses the offset hole loops.
  let washLoops: Loop[] = []
  if (variant === 'duotone' && coloring) {
    const washBits = Array.isArray(coloring.holes) ? coloring.holes : []
    const holes = holeCount(master)
    if (washBits.length && washBits.length !== holes) {
      warnings.push(
        `duotone wash bits (${washBits.length}) do not match hole count (${holes}); extra bits ignored, missing bits treated as unwashed`,
      )
    }
    let flatIndex = 0
    for (const s of master.surfaces) {
      for (const h of s.holes) {
        if (washBits[flatIndex]) {
          washLoops.push(h)
        }
        flatIndex++
      }
    }
  }

  // (c) Size: omit dead holes and dead island surfaces. A washed hole that
  // dies leaves the wash.
  let deadFeatures: Death[] = []
  let keptParts: Death[] = []
  let washSurvivors: Loop[] | undefined
  if (critical) {
    const opsz = applyOpsz(master, size, warnings, sizeParams(opts))
    master = opsz.master
    deadFeatures = opsz.dead
    keptParts = opsz.kept || []
    washSurvivors = opsz.survivingHoles
  }
  if (washLoops.length && washSurvivors) {
    const survivors = washSurvivors
    washLoops = washLoops.filter(h => survivors.includes(h))
  }

  // (d) Matrix, after weight and size.
  const transform = opts.transform
  if (transform !== undefined && transform !== null) {
    checkMatrix(transform)
    master = applyMatrix(master, transform)
    washLoops = washLoops.map(l => applyMatrixToLoop(l, transform))
  }

  // Extra wash geometry is drawn wash, not ink: the weight and the death
  // schedule do not apply to it, only the matrix.
  if (variant === 'duotone' && coloring) {
    let extra = normalizeWashGeometry(coloring.wash_geometry)
    if (extra.length) {
      if (transform !== undefined && transform !== null) {
        extra = extra.map(l => applyMatrixToLoop(l, transform))
      }
      washLoops.push(...extra)
    }
  }

  // (d1) Small-size live area: below 24px drawn small masters remove padding
  // and grow the drawing. The aspect stays; containment then clamps the long axis.
  let liveArea: LiveArea | null = null
  if (size < GRID && opts.liveArea !== false && master.surfaces.length) {
    const live = liveAreaMatrix(
      master,
      size,
      opts.liveArea || 'uniform',
      opts.safeMargin || 0,
    )
    liveArea = live
    const m = live.matrix
    if (m) {
      master = applyMatrix(master, m)
      washLoops = washLoops.map(l => applyMatrixToLoop(l, m))
    }
  }

  // (d2) Containment and pixel precision: always the last geometric stage.
  let contained: Containment | null = null
  if (opts.containment !== false && master.surfaces.length) {
    const c = containMaster(master, size, opts.safeMargin || 0, opts.pixelSnap)
    contained = c
    const m = c.matrix
    if (m) {
      master = applyMatrix(master, m)
      washLoops = washLoops.map(l => applyMatrixToLoop(l, m))
    }
    if (c.flag) {
      warnings.push(c.flag)
    }
  }

  // (e) Emit.
  if (!master.surfaces.length) {
    warnings.push(
      `no surfaces left after opsz at size ${size}px; emitting an empty icon`,
    )
  }
  const secondary = colors.secondary || DEFAULT_SECONDARY
  const inner = emitPaths(
    master,
    ink,
    wash,
    washOpacity,
    variant === 'duotone' ? washLoops : [],
    secondary,
  )
  const svg = `${svgOpen(size, opts) + inner}</svg>`

  return {
    svg,
    bounds: master.surfaces.length ? masterBounds(master) : null,
    containment: contained,
    liveArea,
    warnings,
    variant,
    requestedVariant,
    size,
    weight,
    delta,
    deltaRequested,
    deltaCapped,
    capReason,
    deadFeatures,
    keptParts,
    surfaces: master.surfaces.length,
    holes: holeCount(master),
  }
}
