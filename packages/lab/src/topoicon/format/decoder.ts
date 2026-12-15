// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file decoder.ts
 * @input A packed model from core.ts parse(), or raw model bytes
 * @output Exports parse, decode, decodeModel, decodeIcon, decodeLoopRecord,
 *   expandCritical and isV3Bytes
 * @position Internal to Lab; turns packed Bezier loops into point loops
 *
 * Each loop record is flattened to a polygon (flatten.ts) and resampled to
 * its stored node count (resample.ts), with corners kept as nodes. The
 * output has the point-loop shape that the renderer reads.
 */

import type {
  Coloring,
  Critical,
  Death,
  Loop,
  LoopRecord,
  LoopRef,
  Master,
  Model,
  ModelIcon,
  PackedDeath,
  PackedMaster,
  Point,
  Variant,
} from './types.js'
import { formatNumber, isV3Bytes, parse } from './core.js'
import { flattenLoopWithEnds, segmentJoinCorners } from './flatten.js'
import { resampleClosedCornersWith, segLengths, stencilCorners, sum, topCenterStart } from './resample.js'

export { formatNumber, isV3Bytes, parse }

/** Turn angle above which a vertex is a corner, in degrees. */
const CORNER_DEG = 30

/** A decoded icon: point-loop variants, plus optional value axes. */
export interface DecodedIcon extends ModelIcon<Master, Loop> {
  axes?: unknown
}

/** A whole decoded model: every loop is a point list. */
export interface DecodedModel {
  format: string
  version: 1
  grid: number
  icons: Record<string, DecodedIcon>
  sources?: Record<string, string>
}

function round2(p: Point): Point {
  return [
    Math.round(p[0] * 100) / 100,
    Math.round(p[1] * 100) / 100,
  ]
}

/**
 * Decodes one loop record to `loop.n` points rounded to 0.01u. Corners
 * are the union of segment-join corners and stencil corners over +/- 3
 * grid steps; the second set catches sharp bends inside one segment. A
 * loop with zero arclength gives n copies of its single point.
 */
export function decodeLoopRecord(loop: LoopRecord, quant?: number): Loop {
  const q = quant || 10
  const flat = flattenLoopWithEnds(loop, q)
  const poly = flat.poly
  const n = loop.n
  if (poly.length < 3) {
    return poly.map(round2)
  }
  const lens = segLengths(poly)
  const total = sum(lens)
  if (total <= 0) {
    const pt = round2(poly[0])
    const out: Loop = []
    for (let i = 0; i < n; i++) {
      out.push([pt[0], pt[1]])
    }
    return out
  }
  const start = topCenterStart(poly)
  const joinCorners = segmentJoinCorners(loop, flat.ends, CORNER_DEG)
  const stencil = stencilCorners(poly, lens, total, 3 / q, CORNER_DEG)
  const corners = [...new Set([...joinCorners, ...stencil])].sort(
    (a, b) => a - b,
  )
  return resampleClosedCornersWith(poly, n, start, corners).map(round2)
}

function isPackedDeathList(
  deaths: Array<PackedDeath | Death>,
): deaths is PackedDeath[] {
  return deaths.length > 0 && Array.isArray(deaths[0])
}

/**
 * Expands packed deaths `[kind, surface, hole, size_px]` to objects.
 * Critical values that are already expanded (or have no deaths) return
 * unchanged.
 */
export function expandCritical(
  critical: Critical<PackedDeath> | Critical<Death> | null | undefined,
): Critical<Death> | null {
  if (!critical) {
    return null
  }
  const deaths: Array<PackedDeath | Death> = critical.deaths
  if (!Array.isArray(deaths) || !isPackedDeathList(deaths)) {
    // No packed entries: the list is empty or already holds objects.
    return critical as Critical<Death>
  }
  return {
    ...critical,
    deaths: deaths.map((d) => {
      const e: Death = { kind: d[0], size_px: d[3] }
      if (typeof d[1] === 'number') {
        e.surface = d[1]
      }
      if (typeof d[2] === 'number') {
        e.hole = d[2]
      }
      return e
    }),
  }
}

function resolveLoop(parsed: Model, ref: LoopRef | Loop): Loop {
  const cache = parsed._decodedLoops
  const record = typeof ref === 'number' ? parsed.loops[ref] : undefined
  if (typeof ref !== 'number' || !record) {
    throw new RangeError(
      `loop table entry ${String(ref)} does not exist (table has ${parsed.loops.length} entries)`,
    )
  }
  let loop = cache[ref]
  if (!loop) {
    loop = decodeLoopRecord(record, parsed.quant || 10)
    cache[ref] = loop
  }
  // Return a copy: callers such as the renderer can change loops.
  return loop.map((p): Point => [p[0], p[1]])
}

function decodeMasterV3(parsed: Model, master: PackedMaster): Master {
  return {
    surfaces: master.surfaces.map((s, i) => ({
      outer: resolveLoop(parsed, s.outer),
      holes: s.holes.map(h => resolveLoop(parsed, h)),
      depth: s.depth,
      role: (master.roles && master.roles[i]) || undefined,
    })),
    critical: expandCritical(master.critical || null),
    exact: master.exact,
    axes: master.axes,
    morphs: master.morphs,
    delta: master.delta,
  }
}

function decodeColoringV3(parsed: Model, coloring: Coloring): Coloring<Loop> {
  const wg = coloring.wash_geometry
  if (!wg || !wg.loops) {
    return { ...coloring, wash_geometry: null }
  }
  return {
    ...coloring,
    wash_geometry: { loops: wg.loops.map(ref => resolveLoop(parsed, ref)) },
  }
}

function isMaster<M>(v: Variant<M> | null | undefined): v is M {
  return !!v && Array.isArray((v as { surfaces?: unknown }).surfaces)
}

function assertParsed(parsed: unknown, fn: string): asserts parsed is Model {
  const m = parsed as Partial<Model> | null | undefined
  if (!m || m.version !== 3 || !Array.isArray(m.loops)) {
    throw new TypeError(`${fn} needs a model from parse()`)
  }
}

type PackedVariants = Record<string, Variant<PackedMaster>>
type DecodedVariants = Record<string, Variant<Master, Loop>>

/**
 * Decodes one icon (`{variants}` or a bare variants map) to point loops.
 * Only the loops the icon references are decoded; the parsed model
 * caches them.
 */
export function decodeIcon(parsed: Model, icon: ModelIcon): DecodedIcon
export function decodeIcon(
  parsed: Model,
  icon: PackedVariants,
): DecodedVariants
export function decodeIcon(
  parsed: Model,
  icon: ModelIcon | PackedVariants,
): DecodedIcon | DecodedVariants {
  assertParsed(parsed, 'decodeIcon')
  const wrapped = (icon as Partial<ModelIcon>).variants
  const variants: PackedVariants = wrapped || (icon as PackedVariants)
  const out: DecodedVariants = {}
  for (const name of Object.keys(variants)) {
    const v = variants[name]
    out[name] = isMaster<PackedMaster>(v)
      ? decodeMasterV3(parsed, v)
      : decodeColoringV3(parsed, v as Coloring)
  }
  return wrapped ? { variants: out } : out
}

/** Options for {@link decodeModel}. */
export interface DecodeModelOptions {
  /** Decode each icon the first time it is read. */
  lazy?: boolean
}

/**
 * Decodes a whole parsed model to point loops (a fresh version 1 object
 * with no loop table). Eager by default. With `{lazy: true}` an icon
 * decodes when `model.icons[name]` is first read; `Object.keys` still
 * lists every icon.
 */
export function decodeModel(
  parsed: Model,
  options?: DecodeModelOptions,
): DecodedModel {
  assertParsed(parsed, 'decodeModel')
  const lazy = !!(options && options.lazy)
  const icons: Record<string, DecodedIcon> = {}
  const getters: Record<string, () => DecodedIcon> = {}
  for (const name of Object.keys(parsed.icons || {})) {
    if (!lazy) {
      icons[name] = decodeIcon(parsed, parsed.icons[name])
      continue
    }
    const get = (): DecodedIcon => {
      const icon = decodeIcon(parsed, parsed.icons[name])
      Object.defineProperty(icons, name, {
        value: icon,
        enumerable: true,
        configurable: true,
        writable: true,
      })
      return icon
    }
    getters[name] = get
    Object.defineProperty(icons, name, {
      enumerable: true,
      configurable: true,
      get,
    })
  }
  const out: DecodedModel = {
    format: parsed.format || 'topo-icon-model',
    version: 1,
    grid: parsed.grid || 24,
    icons,
  }
  if (parsed.sources) {
    out.sources = parsed.sources
    // Per-icon value axes are stored as "axes:<icon>" -> JSON.
    for (const key of Object.keys(parsed.sources)) {
      if (key.indexOf('axes:') !== 0) {
        continue
      }
      const name = key.slice(5)
      if (!(name in icons)) {
        continue
      }
      const axes: unknown = JSON.parse(parsed.sources[key])
      if (lazy) {
        const get = getters[name]
        Object.defineProperty(icons, name, {
          enumerable: true,
          configurable: true,
          get: () => {
            const icon = get()
            icon.axes = axes
            return icon
          },
        })
      }
      else {
        icons[name].axes = axes
      }
    }
  }
  return out
}

/** Parses and decodes model bytes in one call. */
export function decode(input: Uint8Array | ArrayBuffer): DecodedModel {
  return decodeModel(parse(input))
}
