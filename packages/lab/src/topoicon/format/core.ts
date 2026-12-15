// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file core.ts
 * @input Binary model bytes (`Uint8Array` or `ArrayBuffer`, magic "TPO3")
 * @output Exports parse, isV3Bytes, svg, svgOpen, exactPaths, VERBS,
 *   formatNumber and the default colours
 * @position Internal to Lab; the first-load runtime that decoder.ts builds on
 *
 * Reads the binary model container into a packed `Model` (loops stay as
 * Bezier records). The byte reader lives in reader.ts and the SVG output of
 * stored exact paths in svg.ts; both are re-exported here.
 */

import type {
  Coloring,
  ColorRole,
  Critical,
  ExactPath,
  LoopRecord,
  Model,
  ModelIcon,
  ModelSubset,
  Morph,
  PackedDeath,
  PackedMaster,
  Point,
  SegmentVerb,
  Surface,
  Variant,
} from './types.js'
import { formatNumber, MAGIC, readEnum, Reader, toUint8 } from './reader.js'

export { formatNumber, isV3Bytes } from './reader.js'
export { DEFAULT_INK, DEFAULT_SECONDARY, exactPaths, svg, svgOpen } from './svg.js'
export type { CoreSvgOptions } from './svg.js'

const VERSION = 3
/** Version 3 plus per-master exact path data and axes. */
const VERSION_EXACT = 4
/** Version 4 plus per-variant morphs and point deltas. */
const VERSION_MORPHS = 5
const COMMANDS = 'MmLlHhVvCcSsQqTtAaZz'
const FLAG_SUBSET = 1

const BINDING = ['gap', 'hole', 'none', 'notch']
const DEATH_KIND = ['merge', 'hole', 'island', 'notch', 'gap']
const MODE = ['hole-wash', 'implied-closure', 'plate', 'mixed', 'new-region']
const WASH_CLASS = ['all-voids', 'some-voids', 'mixed', 'new-region']
const VERB_LINE = 0
const VERB_QUAD = 1
const VERB_CUBIC = 2
const DEATH_ESCAPE = 7

/** Segment verb codes of a binary loop record. */
export const VERBS = {
  line: VERB_LINE,
  quad: VERB_QUAD,
  cubic: VERB_CUBIC,
} as const

function readLoop(r: Reader): LoopRecord {
  // Keep integer grid units here. Integer delta sums are exact, so the
  // closing point equals the start. The decoder divides by quant once.
  const n = r.uvarint()
  const segcount = r.uvarint()
  const verbs: number[] = []
  const nVerbBytes = Math.ceil(segcount / 4)
  for (let i = 0; i < nVerbBytes; i++) {
    const b = r.u8()
    for (let k = 0; k < 4 && verbs.length < segcount; k++) {
      verbs.push((b >> (2 * k)) & 3)
    }
  }
  let x = r.svarint()
  let y = r.svarint()
  const start: Point = [x, y]
  const segments: LoopRecord['segments'] = []
  for (const verb of verbs) {
    const npts
      = verb === VERB_LINE
        ? 1
        : verb === VERB_QUAD
          ? 2
          : verb === VERB_CUBIC
            ? 3
            : -1
    if (npts < 0) {
      throw new Error(`unknown verb ${verb} in v3 loop`)
    }
    const pts: Point[] = []
    for (let p = 0; p < npts; p++) {
      x += r.svarint()
      y += r.svarint()
      pts.push([x, y])
    }
    segments.push([verb as SegmentVerb, pts])
  }
  return { n, start, segments }
}

function readExactPath(r: Reader): string {
  // Count 0 means a raw string follows. Otherwise each token is a command
  // and numbers; a number packs its decimal count in the low 3 bits.
  const count = r.uvarint()
  if (count === 0) {
    return r.string()
  }
  const parts: string[] = []
  for (let t = 0; t < count - 1; t++) {
    const cmd = COMMANDS.charAt(r.uvarint())
    const n = r.uvarint()
    const nums: string[] = []
    for (let k = 0; k < n; k++) {
      const v = r.svarint()
      const dec = ((v % 8) + 8) % 8
      nums.push(formatNumber((v - dec) / 8, dec))
    }
    parts.push(cmd + nums.join(' '))
  }
  return parts.join('')
}

function readMaster(
  r: Reader,
  strings: string[],
  version: number,
): PackedMaster {
  const surfaces: Array<Surface<number>> = []
  const nSurfaces = r.uvarint()
  for (let i = 0; i < nSurfaces; i++) {
    const outer = r.uvarint()
    const nHoles = r.uvarint()
    const holes: number[] = []
    for (let h = 0; h < nHoles; h++) {
      holes.push(r.uvarint())
    }
    surfaces.push({ outer, holes, depth: r.uvarint() })
  }
  let critical: Critical<PackedDeath> | null = null
  if (r.u8()) {
    const flags = r.u8()
    critical = {
      delta_max_u: flags & 1 ? r.svarint() / 1000 : null,
      delta_vis_u: flags & 2 ? r.svarint() / 1000 : null,
      delta_predicted_u: flags & 4 ? r.svarint() / 1000 : null,
      delta_binding: readEnum(r, BINDING, strings),
      deaths: [],
    }
    const nDeaths = r.uvarint()
    for (let d = 0; d < nDeaths; d++) {
      const b = r.u8()
      const kindIdx = b & 7
      const kind
        = kindIdx === DEATH_ESCAPE ? strings[r.uvarint()] : DEATH_KIND[kindIdx]
      const surface = b & 8 ? r.uvarint() : null
      const hole = b & 16 ? r.uvarint() : null
      const sizePx = r.uvarint() / 100
      critical.deaths.push([kind, surface, hole, sizePx])
    }
  }
  const master: PackedMaster = { surfaces, critical }
  if (version >= VERSION_EXACT) {
    const ext = r.u8()
    if (ext & 1) {
      const nPaths = r.uvarint()
      master.exact = []
      for (let e = 0; e < nPaths; e++) {
        const pf = r.u8()
        const ep: ExactPath = {
          rule: pf & 1 ? 'evenodd' : 'nonzero',
          d: readExactPath(r),
        }
        if (pf & 2) {
          ep.role = 'secondary'
        }
        master.exact.push(ep)
      }
    }
    if (ext & 2) {
      const weight = r.uvarint()
      const size = r.uvarint()
      master.axes = { weight: weight || null, size: size || null }
    }
    if (ext & 4) {
      const nRoles = r.uvarint()
      const roles: ColorRole[] = []
      for (let q = 0; q < nRoles; q++) {
        roles.push(r.u8() ? 'secondary' : 'primary')
      }
      master.roles = roles
    }
    if (ext & 8) {
      const morphs: Morph[] = []
      const nm = r.uvarint()
      for (let mi = 0; mi < nm; mi++) {
        const mname = strings[r.uvarint()]
        const params: Record<string, number> = {}
        const np = r.uvarint()
        for (let pi = 0; pi < np; pi++) {
          params[strings[r.uvarint()]] = r.svarint() / 1000
        }
        morphs.push([mname, params])
      }
      master.morphs = morphs
    }
    if (ext & 16) {
      master.delta = r.raw(r.uvarint())
    }
  }
  return master
}

function readColoring(
  r: Reader,
  strings: string[],
  variants: Record<string, Variant<PackedMaster>>,
): Coloring {
  const base = strings[r.uvarint()]
  const mode = readEnum(r, MODE, strings)
  const washClass = readEnum(r, WASH_CLASS, strings)
  const ruleIdx = r.uvarint()
  const bestRule = ruleIdx ? strings[ruleIdx - 1] : null
  const baseMaster = variants[base]
  if (
    !baseMaster
    || !('surfaces' in baseMaster)
    || !Array.isArray(baseMaster.surfaces)
  ) {
    throw new Error(
      `duotone base "${base}" must come before its coloring`,
    )
  }
  let h = 0
  for (const s of baseMaster.surfaces) {
    h += s.holes.length
  }
  const bits: boolean[] = []
  const nBytes = Math.ceil(h / 8)
  for (let i = 0; i < nBytes; i++) {
    const b = r.u8()
    for (let k = 0; k < 8 && bits.length < h; k++) {
      bits.push(!!(b & (1 << k)))
    }
  }
  let washGeometry: Coloring['wash_geometry'] = null
  if (r.u8()) {
    const nLoops = r.uvarint()
    const loops: number[] = []
    for (let l = 0; l < nLoops; l++) {
      loops.push(r.uvarint())
    }
    washGeometry = { loops }
  }
  const coloring: Coloring = {
    base,
    mode,
    wash_class: washClass,
    best_rule: bestRule,
    holes: bits,
    wash_geometry: washGeometry,
  }
  if (r.u8()) {
    coloring.line_xor_rel = r.uvarint() / 10000
  }
  return coloring
}

/**
 * Parses binary model bytes into a packed model. Loops stay as integer
 * Bezier records; use the decoder to turn them into point loops.
 */
export function parse(input: Uint8Array | ArrayBuffer): Model {
  const r = new Reader(toUint8(input))
  const magic = r.raw(4)
  for (let i = 0; i < 4; i++) {
    if (magic[i] !== MAGIC[i]) {
      throw new Error('not a v3 model (bad magic)')
    }
  }
  const version = r.uvarint()
  if (
    version !== VERSION
    && version !== VERSION_EXACT
    && version !== VERSION_MORPHS
  ) {
    throw new Error(`unsupported v3 version ${version}`)
  }
  const grid = r.uvarint()
  const quant = r.uvarint()
  const flags = r.uvarint()
  const nStrings = r.uvarint()
  const strings: string[] = []
  for (let s = 0; s < nStrings; s++) {
    strings.push(r.string())
  }
  const sources: Record<string, string> = {}
  const nSources = r.uvarint()
  for (let k = 0; k < nSources; k++) {
    const key = strings[r.uvarint()]
    sources[key] = strings[r.uvarint()]
  }
  let subset: ModelSubset | null = null
  if (flags & FLAG_SUBSET) {
    subset = {
      source: strings[r.uvarint()],
      full_icons: r.uvarint(),
      icons_requested: r.uvarint(),
      icons_included: r.uvarint(),
      loops_included: r.uvarint(),
      loops_full: r.uvarint(),
      missing: [],
    }
    const nMissing = r.uvarint()
    for (let m = 0; m < nMissing; m++) {
      subset.missing.push(r.string())
    }
  }
  const nLoops = r.uvarint()
  const loops: LoopRecord[] = []
  for (let l = 0; l < nLoops; l++) {
    loops.push(readLoop(r))
  }
  const nIcons = r.uvarint()
  const icons: Record<string, ModelIcon> = {}
  for (let n = 0; n < nIcons; n++) {
    const name = r.string()
    const variants: Record<string, Variant<PackedMaster>> = {}
    const nVariants = r.uvarint()
    for (let v = 0; v < nVariants; v++) {
      const vname = strings[r.uvarint()]
      const kind = r.u8()
      if (kind === 0) {
        variants[vname] = readMaster(r, strings, version)
      }
      else if (kind === 1) {
        variants[vname] = readColoring(r, strings, variants)
      }
      else {
        throw new Error(`unknown variant kind ${kind}`)
      }
    }
    icons[name] = { variants }
  }
  if (!r.eof()) {
    throw new Error(`trailing ${r.remaining()} bytes after v3 model`)
  }
  const model: Model = {
    format: 'topo-icon-model',
    version: 3,
    grid,
    quant,
    sources,
    loops,
    icons,
    _decodedLoops: [],
  }
  if (subset) {
    model.subset = subset
  }
  return model
}
