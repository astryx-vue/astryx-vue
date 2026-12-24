import { inlineSideDeclarations } from './inlineSides.js'
import { containerRadiusCorners } from './radiusCorners.js'
import { splitTopLevelWhitespace } from './tokenReferences.js'

/**
 * Theme properties that a component reads through its own variables.
 *
 * A theme writes ordinary CSS, such as `card: { base: { borderRadius: '20px' } }`.
 * Some components paint that property on more than one element, so the root
 * alone is not enough: the card's header corners follow `--_card-radius`.
 * Each entry here says which variable carries the authored value as well.
 *
 * `expand: 'container'` turns padding into the component's published
 * container padding variables (`--astryx-card-padding-inline-start` and so on).
 * Edge-bleeding children such as Divider and Table read those, so a themed
 * padding moves them too. The padding property itself is not written.
 *
 * Only components whose stylesheet reads the listed variables appear here.
 * `derivedVars.test.ts` checks every name against `packages/core/styles`.
 * Components that read each inline side of their padding on its own are
 * listed in `inlineSides.ts`.
 */
export interface DerivedVarEntry {
  /** The camelCase property a theme author writes. */
  property: string
  /** Variables that receive the same value. */
  vars?: readonly string[]
  /** `container` expands padding into the published container variables. */
  expand?: 'container'
  /**
   * The variables replace the property: the root does not get it. Used when
   * the target is an outer field whose own value of the property means
   * something else, such as the room above a status message.
   */
  replaces?: true
  /**
   * A `borderRadius` entry of a rounded container host (Card, Dialog). Each
   * corner of the radius, from the shorthand or a corner longhand, is also
   * written to the container's corner variables (`--_container-radius-<corner>`),
   * so a radius of different corners reaches the host's full-bleed child corner
   * by corner.
   */
  corners?: true
}

export const DERIVED_VARS: Readonly<Record<string, readonly DerivedVarEntry[]>> = {
  'bottom-sheet': [{ property: 'padding', expand: 'container' }],
  'card': [
    { property: 'borderRadius', vars: ['--_card-radius'], corners: true },
    { property: 'padding', expand: 'container' },
  ],
  // The room between the box and its label. The target is the outer field,
  // whose own gap is the room above the status message.
  'checkbox-input': [{ property: 'gap', vars: ['--_checkbox-input-gap'], replaces: true }],
  'chat-composer': [
    { property: 'borderRadius', vars: ['--_chat-composer-radius'] },
    { property: 'padding', vars: ['--_chat-composer-padding'] },
  ],
  'context-menu': [
    { property: 'borderRadius', vars: ['--_context-menu-radius'] },
    { property: 'padding', vars: ['--_context-menu-padding'] },
  ],
  'dialog': [
    { property: 'borderRadius', vars: ['--_dialog-radius'], corners: true },
    { property: 'padding', expand: 'container' },
  ],
  'divider': [
    'backgroundColor',
    'background-color',
    'background',
    'backgroundImage',
    'background-image',
    'boxShadow',
    'box-shadow',
  ].map(property => ({
    property,
    vars: ['--_divider-root-paint'],
  })),
  'drawer': [{ property: 'padding', expand: 'container' }],
  'dropdown-menu': [
    { property: 'borderRadius', vars: ['--_dropdown-menu-radius'] },
    { property: 'padding', vars: ['--_dropdown-menu-padding'] },
  ],
  'icon': [
    { property: 'width', vars: ['--_icon-width'] },
    { property: 'height', vars: ['--_icon-height'] },
  ],
  'progress-bar-mark': [
    { property: 'width', vars: ['--_progressbar-mark-width'] },
    { property: 'height', vars: ['--_progressbar-mark-height'] },
  ],
  'segmented-control': [
    { property: 'borderRadius', vars: ['--_segmented-control-radius'] },
    { property: 'padding', vars: ['--_segmented-control-padding'] },
  ],
  // A pinned column replays its row's fill from --table-row-overlay, so a
  // theme's row background reaches the pinned cells too.
  'table-row': [{ property: 'backgroundColor', vars: ['--table-row-overlay'] }],
  // The room between the track and its label, as on `checkbox-input`.
  'switch': [{ property: 'gap', vars: ['--_switch-gap'], replaces: true }],
}

const PADDING_SHORTHANDS = new Set(['padding', 'paddingBlock', 'paddingInline'])

const PADDING_PROPS = new Set([
  'padding',
  'paddingBlock',
  'paddingInline',
  'paddingBlockStart',
  'paddingBlockEnd',
  'paddingInlineStart',
  'paddingInlineEnd',
])

/**
 * Physical block longhands and the logical longhand each one is in every
 * horizontal writing mode. `paddingLeft` and `paddingRight` are not mapped:
 * which edge they mean flips in right-to-left text.
 */
const PHYSICAL_BLOCK_PADDING: Record<string, string> = {
  paddingTop: 'paddingBlockStart',
  paddingBottom: 'paddingBlockEnd',
}

interface ParsedPadding {
  blockStart?: string
  blockEnd?: string
  inline?: string
  inlineStart?: string
  inlineEnd?: string
}

/** Split a value on the whitespace between its components; `clamp(8px, 2vw)` stays whole. */
function words(value: string): string[] {
  return splitTopLevelWhitespace(value)
}

function parsePadding(entries: readonly (readonly [string, string])[]): ParsedPadding {
  const parsed: ParsedPadding = {}
  for (const [raw, value] of entries) {
    const prop = PHYSICAL_BLOCK_PADDING[raw] ?? raw
    const parts = words(value)
    // An empty shorthand sets nothing and keeps the longhands before it.
    if (parts.length === 0 && PADDING_SHORTHANDS.has(prop))
      continue
    if (prop === 'padding') {
      parsed.blockStart = parts[0]
      parsed.inline = parts[1] ?? parts[0]
      parsed.blockEnd = parts[2] ?? parts[0]
    }
    else if (prop === 'paddingBlock') {
      parsed.blockStart = parts[0]
      parsed.blockEnd = parts[1] ?? parts[0]
    }
    else if (prop === 'paddingInline') {
      if (parts.length === 1) {
        parsed.inline = parts[0]
      }
      else {
        parsed.inlineStart = parts[0]
        parsed.inlineEnd = parts[1]
      }
    }
    else if (prop === 'paddingBlockStart') {
      parsed.blockStart = value
    }
    else if (prop === 'paddingBlockEnd') {
      parsed.blockEnd = value
    }
    else if (prop === 'paddingInlineStart') {
      parsed.inlineStart = value
    }
    else if (prop === 'paddingInlineEnd') {
      parsed.inlineEnd = value
    }
  }
  return parsed
}

/** Published container padding variables for one component. */
function containerPadding(component: string, parsed: ParsedPadding): [string, string][] {
  const prefix = `--astryx-${component}-padding`
  const start = parsed.inlineStart ?? parsed.inline
  const end = parsed.inlineEnd ?? parsed.inline
  if (start != null && start === end && start === parsed.blockStart && start === parsed.blockEnd)
    return [[prefix, start]]

  const out: [string, string][] = []
  if (parsed.inlineStart != null || parsed.inlineEnd != null) {
    if (start != null)
      out.push([`${prefix}-inline-start`, start])
    if (end != null)
      out.push([`${prefix}-inline-end`, end])
  }
  else if (parsed.inline != null) {
    out.push([`${prefix}-inline`, parsed.inline])
  }
  if (parsed.blockStart != null)
    out.push([`${prefix}-block-start`, parsed.blockStart])
  if (parsed.blockEnd != null)
    out.push([`${prefix}-block-end`, parsed.blockEnd])
  return out
}

function entriesFor(component: string, property: string): readonly DerivedVarEntry[] {
  const entries = DERIVED_VARS[component] ?? []
  const lookup = PADDING_PROPS.has(property) || property in PHYSICAL_BLOCK_PADDING ? 'padding' : property
  return entries.filter(entry => entry.property === property || entry.property === lookup)
}

/**
 * Lower one rule's declarations through the component's derived variables.
 *
 * Input and output are `[camelCase or custom property, value]` pairs. A
 * container-expanded padding, or an entry marked `replaces`, takes the place
 * of the property; every other derived variable is written next to the
 * property it mirrors.
 */
export function applyDerivedVars(
  component: string,
  declarations: readonly (readonly [string, string])[],
): [string, string][] {
  const derived: [string, string][] = []
  const padding: (readonly [string, string])[] = []
  const replaced = new Set<string>()
  for (const [property, value] of declarations) {
    for (const entry of entriesFor(component, property)) {
      if (entry.expand === 'container')
        padding.push([property, value])
      if (entry.replaces || entry.expand === 'container')
        replaced.add(property)
      for (const name of entry.vars ?? [])
        derived.push([name, value])
    }
  }
  const kept = declarations
    .filter(([property]) => !replaced.has(property))
    .map(([p, v]) => [p, v] as [string, string])
  const writesCorners = (DERIVED_VARS[component] ?? []).some(entry => entry.property === 'borderRadius' && entry.corners)
  if (writesCorners)
    derived.push(...containerRadiusCorners(declarations))
  derived.push(...inlineSideDeclarations(component, declarations))
  if (padding.length === 0)
    return [...kept, ...derived]
  return [...kept, ...containerPadding(component, parsePadding(padding)), ...derived]
}
