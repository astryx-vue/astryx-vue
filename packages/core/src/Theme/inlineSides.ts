import { splitTopLevelWhitespace } from './tokenReferences.js'

/**
 * A component whose parts read each inline side of their padding on its own.
 * `vars` names the start and end variables on the element. `root` names the
 * container target whose edge math reads the parts' padding, and its start
 * and end variables.
 */
export interface InlineSideVars {
  vars: readonly [start: string, end: string]
  root?: { target: string, vars: readonly [start: string, end: string] }
}

/**
 * A tab's padding, its selected line and the correction an edge tab makes
 * under TabList's `edge` read the inset of each side. A padding on the base
 * `tab` block, or in one of its color-mode blocks, also reaches TabList's
 * root, so the strip moves its edge tabs by the theme's padding.
 */
export const INLINE_SIDE_VARS: Readonly<Record<string, InlineSideVars>> = {
  'tab': {
    vars: ['--_tab-inset-inline-start', '--_tab-inset-inline-end'],
    root: { target: 'tab-list', vars: ['--_tab-list-inset-start', '--_tab-list-inset-end'] },
  },
  'tab-menu': {
    vars: ['--_tab-inset-inline-start', '--_tab-inset-inline-end'],
  },
}

/** A side reaches a length calculation, where a unitless zero is a number, not a length. */
function asLength(side: string): string {
  return /^[+-]?(?:0+(?:\.0*)?|\.0+)$/.test(side.trim()) ? '0px' : side
}

/**
 * The inline sides one padding declaration gives. One `paddingInline` value
 * gives both sides and two give each; `paddingInlineStart` and
 * `paddingInlineEnd` give their own side. A `padding` shorthand gives both
 * sides when its left and right are the same, because then they are the same
 * in either writing direction. Anything else gives none: a `paddingInline` of
 * more than two values, and a physical left or right that differs from the
 * other side, which is the start side in one direction and the end side in
 * the other.
 *
 * @example inlinePaddingSides('paddingInline', '8px 16px') -> { start: '8px', end: '16px' }
 * @example inlinePaddingSides('paddingInlineEnd', '0') -> { end: '0px' }
 * @example inlinePaddingSides('padding', '4px 20px') -> { start: '20px', end: '20px' }
 */
export function inlinePaddingSides(property: string, value: string): { start?: string, end?: string } | null {
  if (property === 'paddingInlineStart')
    return { start: asLength(value) }
  if (property === 'paddingInlineEnd')
    return { end: asLength(value) }
  if (property === 'padding') {
    const box = splitTopLevelWhitespace(value.trim()).map(asLength)
    if (box.length < 1 || box.length > 4)
      return null
    const right = box[1] ?? box[0]
    const left = box[3] ?? right
    return left === right ? { start: left, end: left } : null
  }
  if (property !== 'paddingInline')
    return null
  const parts = splitTopLevelWhitespace(value.trim()).map(asLength)
  if (parts.length === 1)
    return { start: parts[0], end: parts[0] }
  if (parts.length === 2)
    return { start: parts[0], end: parts[1] }
  return null
}

/**
 * Whether a padding declaration sets a physical inline side that
 * `inlinePaddingSides` cannot read: a `paddingLeft` or `paddingRight`, or a
 * `padding` shorthand whose left and right differ. The side variables then
 * no longer match the padding, so the declaration clears what an earlier one
 * in the block gave them.
 */
export function setsPhysicalInlineSide(property: string, value: string): boolean {
  return property === 'paddingLeft'
    || property === 'paddingRight'
    || (property === 'padding' && inlinePaddingSides(property, value) == null)
}

/**
 * Each side the declarations give, written to `vars`. A later declaration
 * replaces an earlier one's side, and a physical side clears them all.
 */
function sideDeclarations(
  vars: readonly [string, string],
  declarations: readonly (readonly [string, string])[],
): [string, string][] {
  const [startVar, endVar] = vars
  const sides = new Map<string, string>()
  for (const [property, value] of declarations) {
    if (setsPhysicalInlineSide(property, value)) {
      sides.clear()
      continue
    }
    const side = inlinePaddingSides(property, value)
    if (side?.start !== undefined)
      sides.set(startVar, side.start)
    if (side?.end !== undefined)
      sides.set(endVar, side.end)
  }
  return [...sides]
}

/** The side variables a block of declarations writes on the component's own element. */
export function inlineSideDeclarations(
  component: string,
  declarations: readonly (readonly [string, string])[],
): [string, string][] {
  const entry = INLINE_SIDE_VARS[component]
  return entry ? sideDeclarations(entry.vars, declarations) : []
}

/**
 * The rule a base block's inline padding, or that of one of its color-mode
 * blocks, gives the component's root target, such as TabList's root for a
 * tab, or null when it gives none.
 */
export function rootInlineSides(
  component: string,
  declarations: readonly (readonly [string, string])[],
): { target: string, declarations: [string, string][] } | null {
  const root = INLINE_SIDE_VARS[component]?.root
  if (!root)
    return null
  const sides = sideDeclarations(root.vars, declarations)
  return sides.length > 0 ? { target: root.target, declarations: sides } : null
}
