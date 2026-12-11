/**
 * Media surfaces keep their own color scheme after a bundler lowers `light-dark()`.
 *
 * lightningcss (what Vite uses when it targets older browsers) writes each
 * `light-dark()` as `var(--lightningcss-light, …) var(--lightningcss-dark, …)`,
 * and `color-scheme` as the two switches. A custom property substitutes its
 * `var()` references on the element that declares it, so a token declared on
 * the theme root is fixed in the page's scheme. The generated
 * `<theme>/media-scheme.css` re-declares those tokens on each media surface.
 *
 * The check builds each published theme from its entry, lowers it, and
 * resolves every theme-root token inside a light and a dark surface, in a light
 * and a dark page, the way a browser computes custom properties. The intended
 * value is the token resolved entirely in the surface's scheme, which is what
 * `light-dark()` gives where it is kept.
 */
import type { ChildNode, Container, Rule } from 'postcss'
import { Buffer } from 'node:buffer'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { transform } from 'lightningcss'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

type Scheme = 'light' | 'dark'

const THEMES_DIR = join(process.cwd(), 'packages/themes')
const CORE_STYLES = join(process.cwd(), 'packages/core/styles')
const MEDIA_SCHEME = 'media-scheme.css'
const LAYERS = ['astryx.reset', 'astryx.tokens', 'astryx.base', 'astryx.components', 'astryx.overrides']
const SWITCHES = ['--lightningcss-light', '--lightningcss-dark']

/** Old enough that lightningcss lowers `light-dark()`; new enough that it keeps it. */
const LOWERING_TARGETS = { chrome: 100 << 16, safari: 15 << 16 }
const MODERN_TARGETS = { chrome: 130 << 16, safari: 18 << 16 }

const THEMES = readdirSync(THEMES_DIR)
  .filter(name => statSync(join(THEMES_DIR, name)).isDirectory() && name !== 'node_modules')
  .filter(name => readdirSync(join(THEMES_DIR, name)).includes(MEDIA_SCHEME))
  .sort()

/** The theme entry's local stylesheets in import order, then the media surface's own rules from core. */
function themeCss(name: string, { withMediaScheme }: { withMediaScheme: boolean }): string {
  const entry = readFileSync(join(THEMES_DIR, `${name}.css`), 'utf8')
  const files = [...entry.matchAll(/@import '\.\/([^']+)';/g)]
    .map(match => match[1])
    .filter(file => withMediaScheme || !file.endsWith(`/${MEDIA_SCHEME}`))
  const sheets = [...files.map(file => join(THEMES_DIR, file)), join(CORE_STYLES, 'media-theme.css')]
  return sheets
    .map(file => readFileSync(file, 'utf8').replace(/^@import [^;]+;$/gm, ''))
    .join('\n')
}

function compile(css: string, targets: Record<string, number>): string {
  return transform({ filename: 'theme.css', code: Buffer.from(css), targets }).code.toString()
}

interface Declaration { value: string, rank: number, specificity: number, order: number }
type Element = 'page' | 'root' | 'surface'

/** Specificity of a simple selector list item, with `:where()` contributing nothing. */
function specificity(selector: string): number {
  let rest = selector
  for (let index = rest.indexOf(':where('); index !== -1; index = rest.indexOf(':where(')) {
    let depth = 0
    let end = index + ':where'.length
    for (; end < rest.length; end += 1) {
      if (rest[end] === '(')
        depth += 1
      else if (rest[end] === ')' && --depth === 0)
        break
    }
    rest = rest.slice(0, index) + rest.slice(end + 1)
  }
  return (rest.replace(/:not\(\)/g, '').match(/\[|\.|:(?!:)/g) ?? []).length
}

function layerRank(rule: Rule): number | null {
  let rank = LAYERS.length
  for (let parent: Container | undefined = rule.parent; parent && parent.type !== 'root'; parent = parent.parent) {
    if (parent.type !== 'atrule')
      continue
    const atRule = parent as Container & { name: string, params: string }
    if (atRule.name !== 'layer')
      return null
    rank = LAYERS.indexOf(atRule.params.trim())
  }
  return rank
}

/** Which of the three modelled elements a selector matches: page `<html>`, theme wrapper, media surface. */
function elementFor(selector: string, name: string, side: Scheme): Element | null {
  const theme = `\\[data-astryx-theme="${name}"\\]`
  if (selector === ':root')
    return 'page'
  if (new RegExp(`^${theme}$`).test(selector))
    return 'root'
  const anchor = `(?:(?::where\\(:root\\)|${theme}) )?`
  return new RegExp(`^${anchor}\\[data-astryx-media="${side}"\\](?::not\\(.*\\))?$`).test(selector)
    ? 'surface'
    : null
}

/** Every custom property declared on each element, in cascade order (the last one wins). */
function declarations(css: string, name: string, side: Scheme): Record<Element, Map<string, Declaration>> {
  const result: Record<Element, Map<string, Declaration>> = { page: new Map(), root: new Map(), surface: new Map() }
  let order = 0
  postcss.parse(css).walkRules((rule) => {
    const rank = layerRank(rule)
    if (rank === null)
      return
    for (const selector of rule.selectors) {
      const element = elementFor(selector, name, side)
      if (element === null)
        continue
      for (const node of rule.nodes as ChildNode[]) {
        if (node.type !== 'decl' || !node.prop.startsWith('--'))
          continue
        const next = { value: node.value, rank, specificity: specificity(selector), order: order += 1 }
        const previous = result[element].get(node.prop)
        const wins = !previous
          || next.rank > previous.rank
          || (next.rank === previous.rank && next.specificity >= previous.specificity)
        if (wins)
          result[element].set(node.prop, next)
      }
    }
  })
  return result
}

/** Replace each `var()` with the looked-up value; `initial` or a missing name takes the fallback. */
function substitute(value: string, lookup: (name: string) => string | undefined): string {
  let result = ''
  let cursor = 0
  const pattern = /var\(\s*(--[\w-]+)\s*/g
  for (let match = pattern.exec(value); match; match = pattern.exec(value)) {
    let depth = 1
    let end = match.index + 4
    for (; end < value.length && depth > 0; end += 1) {
      if (value[end] === '(')
        depth += 1
      else if (value[end] === ')')
        depth -= 1
    }
    const inner = value.slice(match.index + match[0].length, end - 1)
    const fallback = inner.startsWith(',') ? substitute(inner.slice(1), lookup) : ''
    const found = lookup(match[1])
    result += value.slice(cursor, match.index) + (found === undefined || found === 'initial' ? fallback : found)
    cursor = end
    pattern.lastIndex = end
  }
  return (result + value.slice(cursor)).replace(/\s+/g, ' ').trim()
}

const SWITCH_VALUES: Record<Scheme, Record<string, string>> = {
  light: { '--lightningcss-light': 'initial', '--lightningcss-dark': '' },
  dark: { '--lightningcss-light': '', '--lightningcss-dark': 'initial' },
}

const parsed = new Map<string, Record<Element, Map<string, Declaration>>>()

function declarationsOnce(css: string, name: string, side: Scheme): Record<Element, Map<string, Declaration>> {
  const key = `${name}:${side}:${css}`
  let declared = parsed.get(key)
  if (!declared) {
    declared = declarations(css, name, side)
    parsed.set(key, declared)
  }
  return declared
}

/**
 * The value each token computes to on the surface. Each element substitutes
 * its own declarations and inherits the rest. `ancestorScheme` replaces the
 * page's and the theme root's switches; without it the page uses `pageScheme`
 * and the theme root keeps any `color-scheme` it sets itself.
 */
function surfaceResolver(
  css: string,
  name: string,
  side: Scheme,
  { pageScheme, ancestorScheme }: { pageScheme: Scheme, ancestorScheme?: Scheme },
): (token: string) => string {
  const declared = declarationsOnce(css, name, side)
  const chain: Element[] = ['page', 'root', 'surface']
  const memo = chain.map(() => new Map<string, string | undefined>())
  const computed = (level: number, prop: string): string | undefined => {
    if (memo[level].has(prop))
      return memo[level].get(prop)
    const element = chain[level]
    let result: string | undefined
    if (element !== 'surface' && SWITCHES.includes(prop) && (ancestorScheme || element === 'page')) {
      result = SWITCH_VALUES[ancestorScheme ?? pageScheme][prop]
    }
    else {
      const own = declared[element].get(prop)
      if (own)
        result = substitute(own.value, ref => computed(level, ref))
      else
        result = level === 0 ? undefined : computed(level - 1, prop)
    }
    memo[level].set(prop, result)
    return result
  }
  return token => computed(2, token) ?? ''
}

/** Every custom property the page or the theme root declares, except the scheme switches. */
function rootTokens(css: string, name: string): string[] {
  const declared = declarationsOnce(css, name, 'dark')
  return [...new Set([...declared.page.keys(), ...declared.root.keys()])]
    .filter(token => !SWITCHES.includes(token))
    .sort()
}

const built = new Map(THEMES.map((name) => {
  const withScheme = themeCss(name, { withMediaScheme: true })
  const without = themeCss(name, { withMediaScheme: false })
  return [name, {
    lowered: compile(withScheme, LOWERING_TARGETS),
    loweredWithout: compile(without, LOWERING_TARGETS),
    kept: compile(withScheme, MODERN_TARGETS),
    keptWithout: compile(without, MODERN_TARGETS),
  }]
}))

/** Resolve each `light-dark()` in a value kept for modern browsers under one scheme. */
function resolveLightDark(value: string, scheme: Scheme): string {
  const start = value.search(/light-dark\(/i)
  if (start === -1)
    return value
  const open = start + 'light-dark'.length
  let depth = 0
  let comma = -1
  let end = open
  for (; end < value.length; end += 1) {
    const char = value[end]
    if (char === '(')
      depth += 1
    else if (char === ')' && --depth === 0)
      break
    else if (char === ',' && depth === 1 && comma === -1)
      comma = end
  }
  const chosen = scheme === 'light' ? value.slice(open + 1, comma) : value.slice(comma + 1, end)
  return resolveLightDark(value.slice(0, start) + chosen.trim() + value.slice(end + 1), scheme)
}

describe('media surfaces after light-dark() lowering', () => {
  it('finds every published theme', () => {
    expect(THEMES).toEqual(['butter', 'chocolate', 'gothic', 'matcha', 'neutral', 'stone', 'y2k'])
  })

  it.each(THEMES)('%s: every theme-root token resolves in the surface\'s scheme', (name) => {
    const { lowered, loweredWithout } = built.get(name)!
    const mismatches: string[] = []
    for (const side of ['dark', 'light'] as const) {
      const intended = surfaceResolver(loweredWithout, name, side, { pageScheme: side, ancestorScheme: side })
      for (const pageScheme of ['light', 'dark'] as const) {
        const actual = surfaceResolver(lowered, name, side, { pageScheme })
        for (const token of rootTokens(lowered, name)) {
          if (actual(token) !== intended(token))
            mismatches.push(`${side} surface, ${pageScheme} page, ${token}: ${actual(token)} ≠ ${intended(token)}`)
        }
      }
    }
    expect(mismatches).toEqual([])
  })

  it.each(THEMES)('%s: CSS that keeps light-dark() resolves exactly as before', (name) => {
    const { kept, keptWithout } = built.get(name)!
    const changed: string[] = []
    for (const side of ['dark', 'light'] as const) {
      for (const pageScheme of ['light', 'dark'] as const) {
        const before = surfaceResolver(keptWithout, name, side, { pageScheme })
        const after = surfaceResolver(kept, name, side, { pageScheme })
        for (const token of rootTokens(kept, name)) {
          const was = resolveLightDark(before(token), side)
          const now = resolveLightDark(after(token), side)
          if (was !== now)
            changed.push(`${side} surface, ${pageScheme} page, ${token}: ${was} → ${now}`)
        }
      }
    }
    expect(changed).toEqual([])
  })

  it('without the re-declarations, Neutral\'s accent text on a dark surface keeps the light page\'s color', () => {
    const { lowered, loweredWithout } = built.get('neutral')!
    const token = '--astryx-color-text-accent'
    expect(surfaceResolver(loweredWithout, 'neutral', 'dark', { pageScheme: 'light' })(token)).toBe('#1b1b1b')
    expect(surfaceResolver(lowered, 'neutral', 'dark', { pageScheme: 'light' })(token)).toBe('#f1f1f1')
  })
})
