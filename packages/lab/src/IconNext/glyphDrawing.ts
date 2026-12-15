// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file glyphDrawing.ts
 * @input A topoicon glyph and a render request (set, variant, pixel size, axis values)
 * @output Exports glyphDrawing, GlyphDrawing and GlyphRenderRequest
 * @position Internal to IconNext; builds and caches one SVG component per
 *   glyph and request
 *
 * The icon set renderer writes SVG markup. This module reads that markup into
 * an element tree once and keeps a component that renders it, so a repeat
 * render of the same glyph and values reuses the component and Vue keeps the
 * same `<svg>` mounted.
 */

import type { Component, FunctionalComponent, VNode } from 'vue'
import type { AxisTypes, IconSet } from '../topoicon/generate/glyphTypes.js'
import type { TopoiconGlyph } from './glyphs.js'
import type { SvgElementNode } from './svgMarkup.js'
import { h } from 'vue'
import { render } from '../topoicon/generate/iconSet.js'
import { readSvgMarkup } from './svgMarkup.js'

/** What to draw for one glyph. */
export interface GlyphRenderRequest {
  set: IconSet<AxisTypes>
  variant: string
  sizePx: number
  axisValues: Readonly<Record<string, number | undefined>>
}

/** A glyph drawn for one request: its SVG component and its value label. */
export interface GlyphDrawing {
  component: Component
  /** The accessible name the glyph's own axes give, such as "Battery 60%". */
  label: string | undefined
}

/** Drawings kept per glyph and set. Past this count the oldest is dropped. */
const MAX_DRAWINGS = 64

type DrawingCache = WeakMap<
  TopoiconGlyph,
  WeakMap<IconSet<AxisTypes>, Map<string, GlyphDrawing>>
>

/**
 * The value under `key` in this JavaScript realm, created on first use.
 * Core has the same helper, but no package entry exposes it to Lab.
 */
function realmValue<T>(
  key: symbol,
  create: () => T,
  accepts: (value: unknown) => value is T,
): T {
  const realm = globalThis as typeof globalThis & { [key: symbol]: unknown }
  if (Object.hasOwn(realm, key)) {
    const existing = realm[key]
    return accepts(existing) ? existing : create()
  }
  const value = create()
  realm[key] = value
  return value
}

/**
 * Every copy of IconNext in the page shares one cache. A glyph that one copy
 * draws is not drawn again by another copy.
 */
const cache = realmValue(
  Symbol.for('@astryx-vue/lab/icon-next/glyph-drawings/v1'),
  (): DrawingCache => new WeakMap(),
  (value): value is DrawingCache => value instanceof WeakMap,
)

/** The drawing for a glyph and request, built once and then reused. */
export function glyphDrawing(
  glyph: TopoiconGlyph,
  request: GlyphRenderRequest,
): GlyphDrawing {
  let bySet = cache.get(glyph)
  if (bySet === undefined) {
    bySet = new WeakMap()
    cache.set(glyph, bySet)
  }
  let byRequest = bySet.get(request.set)
  if (byRequest === undefined) {
    byRequest = new Map()
    bySet.set(request.set, byRequest)
  }
  const key = requestKey(request)
  const found = byRequest.get(key)
  if (found !== undefined) {
    // Move the hit to the end, so the least recently used drawing goes first.
    byRequest.delete(key)
    byRequest.set(key, found)
    return found
  }
  const drawing = buildDrawing(glyph, request)
  byRequest.set(key, drawing)
  if (byRequest.size > MAX_DRAWINGS) {
    const oldest = byRequest.keys().next()
    if (!oldest.done)
      byRequest.delete(oldest.value)
  }
  return drawing
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function requestKey({ variant, sizePx, axisValues }: GlyphRenderRequest): string {
  const axes = Object.keys(axisValues)
    .filter(name => axisValues[name] !== undefined)
    .sort()
    .map(name => [name, axisValues[name]])
  return JSON.stringify([variant, sizePx, axes])
}

function renderNode(node: SvgElementNode): VNode {
  return h(node.tag, node.attributes, node.children.map(renderNode))
}

function buildDrawing(
  glyph: TopoiconGlyph,
  { set, variant, sizePx, axisValues }: GlyphRenderRequest,
): GlyphDrawing {
  const props: Record<string, unknown> = { variant, size: sizePx }
  // Only the set's axes and the glyph's own axes reach the renderer. An axis
  // named like a render option (size, title) cannot change the render.
  const declared = new Set([
    ...Object.keys(set.axes),
    ...(isRecord(glyph.axes) ? Object.keys(glyph.axes) : []),
  ])
  for (const name of Object.keys(axisValues)) {
    if (axisValues[name] !== undefined && declared.has(name))
      props[name] = axisValues[name]
  }
  const { svg, style } = render(set, glyph, props)
  const markup = readSvgMarkup(svg)
  const TopoiconSvg: FunctionalComponent = () =>
    h('svg', { ...markup.attributes, style }, markup.children.map(renderNode))
  TopoiconSvg.displayName = `Topoicon(${glyph.name})`
  return { component: TopoiconSvg, label: markup.title }
}
