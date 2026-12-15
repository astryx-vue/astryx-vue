// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file svg.ts
 * @input Stored exact paths of a variant
 * @output Exports svg, svgOpen, exactPaths, CoreSvgOptions and the default colours
 * @position Internal to Lab; the SVG output of core.ts, shared with the renderer
 */

import type { ExactPath, IconColors, Master, PackedMaster, Variant } from './types.js'
import { escapeXml } from './svgEscape.js'

export const DEFAULT_INK = 'currentColor'
/** A custom property lets a theme set the secondary colour with no render. It follows text colour and forced colours. */
export const DEFAULT_SECONDARY = 'var(--icon-secondary, currentColor)'

/**
 * The opening `<svg>` tag. With a title the svg is an image with a name;
 * without one it is decorative.
 * @param size rendered size in px
 * @param opts render options
 * @param opts.title the accessible name; omit for a decorative svg
 * @param grid units of the path data: an exact master's own size, else 24
 */
export function svgOpen(
  size: number,
  opts: { title?: string },
  grid?: number,
): string {
  const a11y
    = typeof opts.title === 'string' && opts.title
      ? ` role="img"><title>${escapeXml(opts.title)}</title>`
      : ' aria-hidden="true" focusable="false">'
  const g = grid || 24
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g} ${g}" width="${size}" height="${size}"${a11y}`
  )
}

/** The `<path>` elements of stored exact paths, in the given colours. */
export function exactPaths(
  exact: readonly ExactPath[],
  colors: IconColors | undefined,
): string {
  const ink = (colors && colors.ink) || DEFAULT_INK
  const secondary = (colors && colors.secondary) || DEFAULT_SECONDARY
  let out = ''
  for (const p of exact) {
    out
      += `<path d="${escapeXml(p.d)}" fill="${escapeXml(p.role === 'secondary' ? secondary : ink)}"${p.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}/>`
  }
  return out
}

/** Options for {@link svg}. */
export interface CoreSvgOptions {
  /** Rendered width and height in pixels. Default: the master's own grid. */
  size?: number
  colors?: IconColors
  /** Accessible name. Without it the icon is decorative. */
  title?: string
}

/**
 * Emits the stored exact paths of one variant as an `<svg>` string, the
 * same markup the renderer emits for an exact master. Returns null when
 * the variant has no stored paths.
 */
export function svg(
  variant: Variant<Master | PackedMaster> | null | undefined,
  opts?: CoreSvgOptions,
): string | null {
  const exact = variant && 'exact' in variant ? variant.exact : undefined
  if (!variant || !exact || !exact.length) {
    return null
  }
  const axes = 'axes' in variant ? variant.axes : undefined
  const o = opts || {}
  const grid = (axes && axes.size) || 24
  return (
    `${svgOpen(o.size === undefined ? grid : o.size, o, grid)
    + exactPaths(exact, o.colors)
    }</svg>`
  )
}
