import type { ColorMode } from './colorModeBlocks.js'
import type { ComponentStyleMap, StyleBlock, StyleOverrides } from './types.js'
import { COLOR_MODES, isColorModeKey, modeConditions } from './colorModeBlocks.js'
import { checkDeclarationName, checkDeclarationValue, warnDroppedDeclaration } from './declarationBoundary.js'
import { applyDerivedVars } from './derivedVars.js'
import { INLINE_SIDE_VARS, rootInlineSides } from './inlineSides.js'
import { COARSE_POINTER_QUERY, hasActivePseudo, pressedPseudo } from './pressSelector.js'
import { normalizeTokenName, prefixTokenReferences } from './tokenName.js'

/** A theme target: `<component-kebab>` or `<component-kebab>-<part>`. */
const TARGET_NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
const PROP_NAME = /^[a-z][a-z0-9-]*$/i
const PSEUDO = new Set([
  ':hover',
  ':focus',
  ':focus-visible',
  ':focus-within',
  ':active',
  ':checked',
  ':disabled',
  ':invalid',
  ':valid',
  ':placeholder-shown',
  ':read-only',
  ':required',
])

/**
 * Keeps a themed `:hover` off disabled controls. `:where()` adds no
 * specificity, so the hover rule still weighs what it would without it.
 */
const HOVER_GUARD = ':where(:not(:disabled, [aria-disabled="true"]))'

/** Media surface a rule is limited to, or none for the theme root. */
export type MediaSurface = 'dark' | 'light'

/**
 * Check a theme target name.
 *
 * Only `<component-kebab>-<part>` names reach the selector. A camelCase or
 * run-together name such as `buttonIcon`, `progressbar`, or `codeblock` is not
 * rewritten; it is refused so the author sees the canonical name instead of a
 * rule that silently matches nothing.
 */
export function assertTargetName(name: string): string {
  if (!TARGET_NAME.test(name))
    throw new Error(`Theme component target "${name}" must be written as <component-kebab>-<part>, for example "button" or "card-header".`)
  return name
}

function escapeAttributeValue(value: string): string {
  return value.replace(/["\\]/g, char => `\\${char}`)
}

interface StyleKeyPart {
  /** kebab-case axis name, such as `variant` or `list-style`. */
  axis: string
  value: string
  /** True for a bare state key such as `selected` or `disabled` (no `:` separator). */
  isState: boolean
}

function parseStyleKey(key: string): StyleKeyPart[] {
  return key.split('+').map((part) => {
    const separator = part.indexOf(':')
    const prop = separator === -1 ? part : part.slice(0, separator)
    const value = separator === -1 ? part : part.slice(separator + 1)
    if (!PROP_NAME.test(prop) || value === '')
      throw new Error(`Theme component style "${key}" must be base, a state, or prop:value.`)
    return {
      axis: prop.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
      value,
      isState: separator === -1,
    }
  })
}

/**
 * Selectors for one target and style key.
 *
 * `variant:secondary` matches the reflected attribute
 * `.astryx-button[data-variant="secondary"]`, and also this package's
 * modifier class `.astryx-button--variant-secondary`. Bare state keys such as
 * `selected` and `disabled` match both `[data-selected="selected"]` and
 * `[data-selected="true"]`, since components use both conventions.
 */
export function targetSelectors(target: string, key: string, surface?: MediaSurface): string[] {
  const root = `.astryx-${assertTargetName(target)}`
  const selectors = key === 'base'
    ? [root]
    : (() => {
        const parts = parseStyleKey(key)
        const attrCombos = parts.reduce<string[]>((acc, part) => {
          const escaped = escapeAttributeValue(part.value)
          const options = part.isState && part.value !== 'true'
            ? [`[data-${part.axis}="${escaped}"]`, `[data-${part.axis}="true"]`]
            : [`[data-${part.axis}="${escaped}"]`]
          return acc.flatMap(prefix => options.map(opt => `${prefix}${opt}`))
        }, [''])
        const attrSelectors = attrCombos.map(attrs => `${root}${attrs}`)
        const modifiers = parts.map(part => `${root}--${part.axis}-${part.value}`).join('')
        const modifierSafe = parts.every(part => /^[\w-]+$/.test(part.value))
        return modifierSafe ? [...attrSelectors, `${root}${modifiers}`] : attrSelectors
      })()
  return surface
    ? selectors.map(selector => `[data-astryx-media="${surface}"] ${selector}`)
    : selectors
}

function withPseudo(selectors: readonly string[], pseudo: string): string {
  const suffix = pseudo === ':hover' ? `:hover${HOVER_GUARD}` : pseudo
  return selectors.map(selector => `${selector}${suffix}`).join(', ')
}

/**
 * A component style property as CSS. camelCase becomes kebab-case. A custom
 * property gets the `--astryx-` prefix, so `--button-radius` and
 * `--astryx-button-radius` name the same variable; a component-internal
 * `--_name` is kept as written.
 */
function cssProperty(name: string): string {
  if (name.startsWith('--'))
    return name.startsWith('--_') ? name : normalizeTokenName(name)
  return name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
}

interface DeclarationOptions {
  toProperty?: (name: string) => string
}

function declarationBlock(
  entries: readonly (readonly [string, string])[],
  location: string,
  { toProperty = cssProperty }: DeclarationOptions = {},
): string {
  const lines: string[] = []
  for (const [raw, rawValue] of entries) {
    const property = toProperty(raw)
    const value = prefixTokenReferences(rawValue)
    const reason = checkDeclarationName(property) ?? checkDeclarationValue(value)
    if (reason != null) {
      warnDroppedDeclaration(property, value, location, reason)
      continue
    }
    lines.push(`  ${property}: ${value};`)
  }
  return lines.join('\n')
}

interface SplitOverrides {
  base: [string, string][]
  pseudos: [string, Record<string, string>][]
  modes: Partial<Record<ColorMode, StyleBlock>>
}

function isWhereSelector(key: string): boolean {
  if (!key.startsWith(':where(') || !key.endsWith(')') || /[{};\r\n]/.test(key) || key.includes('/*') || key.includes('*/'))
    return false
  if (key.slice(':where('.length, -1).trim() === '')
    return false
  let depth = 0
  for (let i = ':where'.length; i < key.length; i++) {
    const ch = key[i]
    if (ch === '(')
      depth++
    else if (ch === ')')
      depth--
    if (depth === 0 && i < key.length - 1)
      return false
    if (depth < 0)
      return false
  }
  return depth === 0
}

/**
 * Sort one style block into declarations, pseudo-class blocks and, for a style
 * key, its `@light` and `@dark` blocks. A value left undefined is not set.
 */
function splitOverrides(overrides: StyleOverrides, location: string, withModes: boolean): SplitOverrides {
  const base: [string, string][] = []
  const pseudos: [string, Record<string, string>][] = []
  const modes: Partial<Record<ColorMode, StyleBlock>> = {}
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined)
      continue
    if (withModes && isColorModeKey(key)) {
      if (value === null || typeof value !== 'object')
        throw new Error(`${location}: theme style block "${key}" must be an object of CSS declarations.`)
      modes[key === '@dark' ? 'dark' : 'light'] = value as StyleBlock
      continue
    }
    if (key.startsWith(':')) {
      if ((!PSEUDO.has(key) && !isWhereSelector(key)) || typeof value === 'string')
        throw new Error(`${location}: theme style pseudo "${key}" is not supported.`)
      pseudos.push([key, value as Record<string, string>])
      continue
    }
    if (typeof value !== 'string')
      throw new Error(`${location}: theme style property "${key}" must be a CSS value.`)
    base.push([key, value])
  }
  return { base, pseudos, modes }
}

/**
 * 主题里的 `:hover` 只在主指针能悬停的设备上生效：触屏点击后会把 `:hover`
 * 留在最后一个按钮上，不加这层媒体查询会让悬停样式一直挂着。
 */
const HOVER_QUERY = '(hover: hover)'
const ANY_HOVER_PSEUDO = /:hover(?![-\w])/

/**
 * One themed `:active` follows the touch press model: the `:active` rule
 * applies off a coarse pointer, and under one the press attribute takes its
 * place, so a finger paints the press only while the press is believed.
 * A pseudo containing `:hover` applies only under `@media (hover: hover)`.
 */
function pseudoRules(selectors: readonly string[], pseudo: string, body: string): string[] {
  const rules = !hasActivePseudo(pseudo)
    ? [`${withPseudo(selectors, pseudo)} {\n${body}\n}`]
    : [
        `@media not all and ${COARSE_POINTER_QUERY} {\n${withPseudo(selectors, pseudo)} {\n${body}\n}\n}`,
        `@media ${COARSE_POINTER_QUERY} {\n${withPseudo(selectors, pressedPseudo(pseudo))} {\n${body}\n}\n}`,
      ]
  return ANY_HOVER_PSEUDO.test(pseudo)
    ? rules.map(rule => `@media ${HOVER_QUERY} {\n${rule}\n}`)
    : rules
}

/** Rules for one style block on `selectors`, each passed through `wrap`. */
function blockRules(
  target: string,
  overrides: StyleOverrides,
  selectors: readonly string[],
  where: string,
  wrap: (rule: string) => string,
  surface: MediaSurface | undefined,
  withModes: boolean,
): string[] {
  const rules: string[] = []
  const { base, pseudos, modes } = splitOverrides(overrides, where, withModes)
  const body = declarationBlock(applyDerivedVars(target, base), where)
  if (body)
    rules.push(wrap(`${selectors.join(', ')} {\n${body}\n}`))
  for (const [pseudo, block] of pseudos) {
    const pseudoBody = declarationBlock(applyDerivedVars(target, Object.entries(block)), `${where}["${pseudo}"]`)
    if (pseudoBody)
      rules.push(...pseudoRules(selectors, pseudo, pseudoBody).map(wrap))
  }
  // Color-mode blocks follow the rules they refine at the same weight, so in
  // their own mode they win by order, and in the other they write nothing.
  for (const mode of COLOR_MODES) {
    const block = modes[mode]
    if (block === undefined)
      continue
    const modeWhere = `${where}["@${mode}"]`
    if (surface !== undefined) {
      // A media surface fixes the mode: only its own block applies.
      if (surface === mode)
        rules.push(...blockRules(target, block, selectors, modeWhere, wrap, surface, false))
      continue
    }
    for (const { suffix, media } of modeConditions(mode)) {
      const modeSelector = `:is(${selectors.join(', ')})${suffix}`
      const modeWrap = media === undefined ? wrap : (rule: string) => wrap(`@media ${media} {\n${rule}\n}`)
      rules.push(...blockRules(target, block, [modeSelector], modeWhere, modeWrap, surface, false))
    }
  }
  return rules
}

/** One rule of the side variables that a block's inline padding gives the root target, or none. */
function rootSideRule(
  target: string,
  declarations: readonly (readonly [string, string])[],
  selectors: readonly string[],
  where: string,
  wrap: (rule: string) => string,
): string[] {
  const root = rootInlineSides(target, declarations)
  if (root == null)
    return []
  const body = declarationBlock(root.declarations, where)
  return body ? [wrap(`${selectors.join(', ')} {\n${body}\n}`)] : []
}

/**
 * The base block's inline padding also reaches the root target whose edge
 * math reads it, such as TabList's root for a tab. Its color-mode blocks do
 * too, under the same mode conditions as the component's own rules. A
 * pseudo-class block, a state or a prop sets only the element's own inset.
 */
function rootSideRules(target: string, overrides: StyleOverrides, where: string, surface: MediaSurface | undefined): string[] {
  const rootTarget = INLINE_SIDE_VARS[target]?.root?.target
  if (rootTarget === undefined)
    return []
  const selectors = targetSelectors(rootTarget, 'base', surface)
  const { base, modes } = splitOverrides(overrides, where, true)
  const rules = rootSideRule(target, base, selectors, where, rule => rule)
  for (const mode of COLOR_MODES) {
    const block = modes[mode]
    if (block === undefined)
      continue
    const modeWhere = `${where}["@${mode}"]`
    const declarations = splitOverrides(block, modeWhere, false).base
    if (surface !== undefined) {
      if (surface === mode)
        rules.push(...rootSideRule(target, declarations, selectors, modeWhere, rule => rule))
      continue
    }
    for (const { suffix, media } of modeConditions(mode)) {
      const wrap = media === undefined ? (rule: string) => rule : (rule: string) => `@media ${media} {\n${rule}\n}`
      rules.push(...rootSideRule(target, declarations, [`:is(${selectors.join(', ')})${suffix}`], modeWhere, wrap))
    }
  }
  return rules
}

/**
 * Compile a component style map into rule text, without scope or layer.
 *
 * Each rule targets the stable `.astryx-<target>` class plus the reflected
 * `data-*` attributes for the style key. Derived variables come along, so
 * a themed `borderRadius` or `padding` reaches the component's internals.
 */
export function compileComponentRules(
  components: ComponentStyleMap | undefined,
  location: string,
  surface?: MediaSurface,
): string[] {
  const rules: string[] = []
  for (const [target, styles] of Object.entries(components ?? {})) {
    if (styles === undefined)
      continue
    for (const [key, overrides] of Object.entries(styles)) {
      if (overrides === undefined)
        continue
      const where = `${location}components.${target}["${key}"]`
      rules.push(...blockRules(target, overrides, targetSelectors(target, key, surface), where, rule => rule, surface, true))
      if (key === 'base')
        rules.push(...rootSideRules(target, overrides, where, surface))
    }
  }
  return rules
}

/**
 * One `selector { name: value; }` block from a resolved token map, or nothing
 * when empty. Names are written exactly as given: shared tokens already carry
 * the `--astryx-` prefix and theme-local tokens keep their own names.
 */
export function tokenRule(
  selector: string,
  tokens: Readonly<Record<string, string>> | undefined,
  location: string,
): string[] {
  const entries = Object.entries(tokens ?? {})
  if (entries.length === 0)
    return []
  const body = declarationBlock(entries, location, { toProperty: name => name })
  return body ? [`${selector} {\n${body}\n}`] : []
}
