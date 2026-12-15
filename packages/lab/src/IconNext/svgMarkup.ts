// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file svgMarkup.ts
 * @input SVG markup written by the topoicon icon set renderer
 * @output Exports readSvgMarkup, SvgMarkup and SvgElementNode
 * @position Internal to IconNext; turns renderer markup into a plain element
 *   tree that the glyph component renders with `h()`
 */

/** One element under the `<svg>`: its tag, attributes and children. */
export interface SvgElementNode {
  tag: string
  attributes: Record<string, string>
  children: SvgElementNode[]
}

/** The renderer markup read into data. */
export interface SvgMarkup {
  /** The `<svg>` attributes IconNext keeps. */
  attributes: Record<string, string>
  children: SvgElementNode[]
  /** The text of the `<title>`, which core Icon renders as `label`. */
  title: string | undefined
}

/** The `<svg>` attributes IconNext keeps; size and a11y come from core Icon. */
const KEPT_SVG_ATTRIBUTES = new Set(['viewBox', 'shape-rendering', 'fill'])

const TAG = /<(\/?)([a-z]+)((?:\s+[a-z:-]+="[^"]*")*)\s*(\/?)>/gi
const ATTRIBUTE = /([a-z:-]+)="([^"]*)"/gi
const TITLE = /<title>([^<]*)<\/title>/

/**
 * Reads renderer markup into an element tree. The renderer writes only
 * `<svg>`, `<g>`, `<path>` and `<title>` with quoted attributes, so a small
 * tag reader is enough. The `<title>` text is returned, not rendered: core
 * Icon owns the label.
 */
export function readSvgMarkup(svg: string): SvgMarkup {
  const titleText = TITLE.exec(svg)?.[1]
  const root: SvgMarkup = {
    attributes: {},
    children: [],
    title: titleText === undefined ? undefined : unescapeAttribute(titleText),
  }
  const stack: SvgElementNode[] = []
  let skipDepth = 0
  for (const match of svg.matchAll(TAG)) {
    const [, closing, tag = '', rawAttributes = '', selfClosing] = match
    if (tag === 'title') {
      skipDepth += closing ? -1 : selfClosing ? 0 : 1
      continue
    }
    if (skipDepth > 0)
      continue
    if (tag === 'svg') {
      if (!closing) {
        for (const [name, value] of readAttributes(rawAttributes)) {
          if (KEPT_SVG_ATTRIBUTES.has(name))
            root.attributes[name] = value
        }
      }
      continue
    }
    if (closing) {
      const node = stack.pop()
      if (node !== undefined)
        (stack.at(-1)?.children ?? root.children).push(node)
      continue
    }
    const node: SvgElementNode = { tag, attributes: Object.fromEntries(readAttributes(rawAttributes)), children: [] }
    if (selfClosing)
      (stack.at(-1)?.children ?? root.children).push(node)
    else
      stack.push(node)
  }
  return root
}

function* readAttributes(raw: string): Generator<[string, string]> {
  for (const [, name = '', value = ''] of raw.matchAll(ATTRIBUTE)) {
    if (name === 'xmlns' || name.startsWith('xmlns:'))
      continue
    yield [name, unescapeAttribute(value)]
  }
}

function unescapeAttribute(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}
