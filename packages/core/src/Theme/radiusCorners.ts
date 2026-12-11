import { splitTopLevelWhitespace } from './tokenReferences.js'

/** The physical corners of a radius, in `border-radius` order (top-left first, clockwise). */
export const PHYSICAL_RADIUS_CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left'] as const

/** The logical corners of a radius, as `border-start-start-radius` names them. */
export const LOGICAL_RADIUS_CORNERS = ['start-start', 'start-end', 'end-start', 'end-end'] as const

/**
 * The container's radius variable. A rounded container host (Card, Dialog)
 * sets it to its own radius. A theme writes each corner of a host's radius to
 * `--_container-radius-<corner>`, and the host works out from them the corner
 * each full-bleed child takes.
 */
export const CONTAINER_RADIUS_VAR = '--_container-radius'

/** The corner longhands of `border-radius`, each with the corner name its container variable takes. */
const RADIUS_CORNER_PROPS: Readonly<Record<string, string>> = {
  borderTopLeftRadius: 'top-left',
  borderTopRightRadius: 'top-right',
  borderBottomRightRadius: 'bottom-right',
  borderBottomLeftRadius: 'bottom-left',
  borderStartStartRadius: 'start-start',
  borderStartEndRadius: 'start-end',
  borderEndStartRadius: 'end-start',
  borderEndEndRadius: 'end-end',
}

/** Whether `property` is `borderRadius` or one of its corner longhands. */
export function isRadiusProperty(property: string): boolean {
  return property === 'borderRadius' || property in RADIUS_CORNER_PROPS
}

/**
 * The four corners of a `border-radius` value, as its longhands take them
 * (top-left first, clockwise; an elliptical corner keeps both radii, `8px 4px`),
 * or null when it is not one to four radii on each side of an optional `/`.
 */
export function radiusCorners(value: string): string[] | null {
  // The `/` between the horizontal and the vertical radii, outside
  // parentheses (`calc(1rem / 2)` is one length).
  let depth = 0
  let slash = -1
  for (let i = 0; i < value.length; i++) {
    const char = value[i]
    if (char === '(') {
      depth++
    }
    else if (char === ')') {
      depth--
    }
    else if (char === '/' && depth === 0) {
      if (slash !== -1)
        return null
      slash = i
    }
  }
  const sides = (slash === -1 ? [value] : [value.slice(0, slash), value.slice(slash + 1)]).map((side) => {
    const parts = splitTopLevelWhitespace(side.trim())
    if (parts.length < 1 || parts.length > 4)
      return null
    const [a, b = a, c = a, d = b] = parts
    return [a, b, c, d]
  })
  if (sides.some(side => side == null))
    return null
  const [h, v] = sides as string[][]
  return h.map((x, i) => (v != null && v[i] !== x ? `${x} ${v[i]}` : x))
}

/**
 * The container corner variables for a host's radius declarations. The
 * shorthand sets each physical corner and clears each logical one (`initial`
 * leaves it without a value, so the host falls back to the physical corner);
 * a corner longhand sets its own corner. A later declaration replaces what an
 * earlier one gave a corner, as the cascade does on the element.
 */
export function containerRadiusCorners(declarations: readonly (readonly [string, string])[]): [string, string][] {
  const corners = new Map<string, string>()
  for (const [property, value] of declarations) {
    if (property === 'borderRadius') {
      for (const name of Object.values(RADIUS_CORNER_PROPS))
        corners.delete(`${CONTAINER_RADIUS_VAR}-${name}`)
      const each = radiusCorners(value)
      if (each == null)
        continue
      PHYSICAL_RADIUS_CORNERS.forEach((name, i) => corners.set(`${CONTAINER_RADIUS_VAR}-${name}`, each[i]))
      for (const name of LOGICAL_RADIUS_CORNERS)
        corners.set(`${CONTAINER_RADIUS_VAR}-${name}`, 'initial')
    }
    else if (property in RADIUS_CORNER_PROPS) {
      const name = `${CONTAINER_RADIUS_VAR}-${RADIUS_CORNER_PROPS[property]}`
      corners.delete(name)
      corners.set(name, value)
    }
  }
  return [...corners]
}
