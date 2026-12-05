import type { MediaSurface } from './componentStyles.js'
import type { ComponentStyleMap } from './types.js'
import { compileComponentRules, targetSelectors } from './componentStyles.js'
import { checkDeclarationValue } from './declarationBoundary.js'
import { prefixTokenReferences } from './tokenName.js'

/** An authored value as CSS, or undefined when it cannot stay one declaration. */
function safeValue(value: unknown): string | undefined {
  if (typeof value !== 'string')
    return undefined
  const css = prefixTokenReferences(value)
  return checkDeclarationValue(css) === null ? css : undefined
}

/**
 * Explicit props that must keep winning over a theme's own type rules.
 *
 * Theme rules sit in `astryx.overrides`, above the component layer. A theme
 * that styles `heading level:2` or `text type:body` would otherwise beat an
 * explicit `weight`, `color`, or `size` prop on that element. Restating the
 * prop classes after the theme rules puts the prop back on top.
 *
 * Values mirror the component stylesheets in `packages/core/styles`, so a
 * restated prop looks exactly as it does without a theme.
 */
const GUARDS: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>> = {
  heading: {
    'weight:regular': { fontWeight: 'var(--astryx-font-weight-regular, 400)' },
    'weight:medium': { fontWeight: 'var(--astryx-font-weight-medium, 500)' },
    'weight:semibold': { fontWeight: 'var(--astryx-font-weight-semibold, 600)' },
    'weight:bold': { fontWeight: 'var(--astryx-font-weight-bold, 700)' },
    'color:primary': { color: 'var(--astryx-color-text-primary, light-dark(#171717, #fafafa))' },
    'color:secondary': { color: 'var(--astryx-color-text-secondary, light-dark(#525252, #a3a3a3))' },
    'color:accent': { color: 'var(--astryx-color-text-accent, #0074e2)' },
  },
  text: {
    'weight:regular': { fontWeight: 'var(--astryx-font-weight-regular, 400)' },
    'weight:medium': { fontWeight: 'var(--astryx-font-weight-medium, 500)' },
    'weight:semibold': { fontWeight: 'var(--astryx-font-weight-semibold, 600)' },
    'weight:bold': { fontWeight: 'var(--astryx-font-weight-bold, 700)' },
    'size:sm': { fontSize: 'var(--astryx-text-sm-size, 0.75rem)' },
    'size:md': { fontSize: 'var(--astryx-text-md-size, 0.875rem)' },
    'size:lg': { fontSize: 'var(--astryx-text-lg-size, 1rem)' },
    'size:xl': { fontSize: 'var(--astryx-text-xl-size, 1.25rem)' },
    'color:primary': { color: 'var(--astryx-color-text-primary, light-dark(#171717, #fafafa))' },
    'color:secondary': { color: 'var(--astryx-color-text-secondary, light-dark(#525252, #a3a3a3))' },
    'color:accent': { color: 'var(--astryx-color-text-accent, #0074e2)' },
    'color:disabled': { color: 'var(--astryx-color-text-disabled, light-dark(#a3a3a3, #525252))' },
    'color:placeholder': { color: 'var(--astryx-color-text-placeholder, #737373)' },
  },
  link: {
    'color:primary': { color: 'var(--astryx-link-primary-foreground, var(--astryx-color-text-primary, #171717))' },
    'color:secondary': { color: 'var(--astryx-link-secondary-foreground, var(--astryx-color-text-secondary, #525252))' },
    'color:accent': { color: 'var(--astryx-link-accent-foreground, #0074e2)' },
  },
}

const PROPERTY_CSS: Record<string, string> = { fontWeight: 'font-weight', fontSize: 'font-size', color: 'color' }

export interface PropGuardOptions {
  /** Limit the rules to one media surface. */
  surface?: MediaSurface
  /** Emit for every guarded target, even when `components` does not touch it. */
  force?: boolean
  /** Emit only the prop keys `components` writes itself, with its own values. */
  authoredOnly?: boolean
  /** A surface falls back to the root theme's authored prop value. */
  inherited?: ComponentStyleMap
}

const MODE_KEYS = ['@light', '@dark'] as const

/** The guarded declarations of one prop key: a base block and color-mode blocks. */
type GuardBlock = Record<string, string | Record<string, string>>

/** The guarded properties `block` sets with a value that can stay one declaration. */
function guardedDeclarations(block: unknown, properties: readonly string[]): Record<string, string> {
  const declarations: Record<string, string> = {}
  if (block === null || typeof block !== 'object' || Array.isArray(block))
    return declarations
  for (const property of properties) {
    const value = (block as Record<string, unknown>)[property]
    if (safeValue(value) !== undefined)
      declarations[property] = value as string
  }
  return declarations
}

/**
 * The guarded values one authored prop block writes, in its base and in its
 * `@light` and `@dark` blocks. Other declarations stay out: a `font`
 * shorthand, say, would reset the type rule's line height and family, which
 * the prop keeps. A value that cannot stay one declaration counts as unset.
 */
function authoredGuard(block: unknown, properties: readonly string[]): GuardBlock | null {
  if (block === null || typeof block !== 'object')
    return null
  const guard: GuardBlock = guardedDeclarations(block, properties)
  for (const mode of MODE_KEYS) {
    const declarations = guardedDeclarations((block as Record<string, unknown>)[mode], properties)
    if (Object.keys(declarations).length > 0)
      guard[mode] = declarations
  }
  return Object.keys(guard).length > 0 ? guard : null
}

/**
 * A layer's own guard values over the root theme's. A base value of the
 * layer's own covers both modes, as its rule does in the cascade, so the
 * root's mode values fill in only where the layer sets no base value.
 */
function mergeGuard(own: GuardBlock | null, root: GuardBlock | null, properties: readonly string[]): GuardBlock | null {
  if (root === null)
    return own
  const merged: GuardBlock = {}
  for (const property of properties) {
    const base = own?.[property] ?? root[property]
    if (typeof base === 'string')
      merged[property] = base
    for (const mode of MODE_KEYS) {
      const value = (own?.[mode] as Record<string, string> | undefined)?.[property]
        ?? (own?.[property] === undefined ? (root[mode] as Record<string, string> | undefined)?.[property] : undefined)
      if (value !== undefined)
        merged[mode] = { ...(merged[mode] as Record<string, string> | undefined), [property]: value }
    }
  }
  return Object.keys(merged).length > 0 ? merged : null
}

/** Rule text for one guard block: its base and color-mode values, through the component rule compiler. */
function guardBlockRules(target: string, key: string, block: GuardBlock, surface: MediaSurface | undefined): string[] {
  return compileComponentRules({ [target]: { [key]: block } }, '', surface)
}

/**
 * Prop rules for every guarded target this component map touches.
 *
 * Core's value comes first, then the values a theme writes for the prop key
 * itself, base and color-mode blocks alike, for example
 * `heading: { 'weight:medium': { fontWeight: '450' } }` or
 * `text: { 'size:sm': { '@dark': { fontSize: '13px' } } }`. Both follow the
 * type rules, so the prop wins over a themed type in any authored order, and
 * the theme's own prop value wins over Core's. A value that cannot stay one
 * declaration was already reported where the component rule was compiled, so
 * it counts as unset and Core's value applies.
 */
export function propGuardRules(components: ComponentStyleMap | undefined, options: PropGuardOptions = {}): string[] {
  const rules: string[] = []
  for (const [target, keys] of Object.entries(GUARDS)) {
    const own = components?.[target]
    if (own === undefined && !options.force)
      continue
    for (const [key, declarations] of Object.entries(keys)) {
      const properties = Object.keys(declarations)
      const authored = authoredGuard(own?.[key], properties)
      if (options.authoredOnly) {
        if (authored !== null)
          rules.push(...guardBlockRules(target, key, authored, options.surface))
        continue
      }
      const block = mergeGuard(authored, authoredGuard(options.inherited?.[target]?.[key], properties), properties)
      const body = Object.entries(declarations).map(([property, value]) => `${PROPERTY_CSS[property]}: ${value};`).join(' ')
      const selectors = targetSelectors(target, key, options.surface)
      rules.push(`${selectors.join(', ')} { ${body} }`)
      if (block !== null)
        rules.push(...guardBlockRules(target, key, block, options.surface))
      // Core's hover color for an accent link sits in a lower layer, so the
      // pin above would hide it. Restating it on hover keeps a container's or
      // theme's `--link-hover-color` working on a styled link, at no added
      // weight: a theme's own `:hover` color for the key still wins.
      if (target === 'link' && key === 'color:accent') {
        const rest = safeValue(block?.color) ?? 'var(--astryx-link-accent-foreground, #0074e2)'
        const hover = selectors.map(selector => `${selector}:where(:hover):where(:not(:disabled, [aria-disabled="true"]))`).join(', ')
        rules.push(`${hover} { color: var(--astryx-link-hover-color, ${rest}); }`)
      }
    }
  }
  return rules
}

/**
 * An adaptation rule's own prop values again, on a media surface.
 *
 * A surface that restyles a guarded target writes its prop guard after every
 * adaptation block, carrying the root theme's value where the surface sets
 * none. The adaptation's own value is the later write in the theme, and only
 * the surface's own value for the key outranks it. So, after the surfaces,
 * each rule writes its values again on the surface, for every key where the
 * surface sets no base value and none in its own mode (a surface fixes the
 * mode, so its other mode's block never applies there).
 */
export function surfaceReplayRules(
  ruleComponents: ComponentStyleMap | undefined,
  surfaceComponents: ComponentStyleMap | undefined,
  surface: MediaSurface,
): string[] {
  const rules: string[] = []
  for (const [target, keys] of Object.entries(GUARDS)) {
    if (surfaceComponents?.[target] === undefined)
      continue
    for (const [key, declarations] of Object.entries(keys)) {
      const properties = Object.keys(declarations)
      const own = authoredGuard(ruleComponents?.[target]?.[key], properties)
      if (own === null)
        continue
      const surfaceOwn = authoredGuard(surfaceComponents[target]?.[key], properties)
      const surfaceWrites = surfaceOwn !== null
        && (properties.some(property => surfaceOwn[property] !== undefined) || surfaceOwn[`@${surface}`] !== undefined)
      if (!surfaceWrites)
        rules.push(...guardBlockRules(target, key, own, surface))
    }
  }
  return rules
}

/** Whether a component map touches any guarded target. */
export function touchesGuardedTargets(components: ComponentStyleMap | undefined): boolean {
  return Object.keys(GUARDS).some(target => components?.[target] !== undefined)
}
