/**
 * @file handle.ts
 * @position Internal to motion/layout; split from upstream motion/animatedLayout.ts
 */

import type { ListLayoutCalls } from '../listLayoutKey'
import type { LayoutEdge } from './edge'
import type { ChangeStart } from './play'
import type { GlideProgress } from './timing'
import { sharedKey } from '../../utils/sharedRealm'
import { LIST_LAYOUT } from '../listLayoutKey'

// Registered keys, so a swizzled copy of this module reads a package handle.
const AREA = sharedKey('animated-layout/area', 1)
const AREA_EXIT = sharedKey('animated-layout/area-exit', 1)

/**
 * Reads, before an exit's first write, what clipping `area`'s own `edge`
 * takes, and returns what plays that clip on the exit's motion.
 */
export type SurfaceClip = (
  element: Element,
  area: Element,
  edge: LayoutEdge,
) => (
  rtl: boolean,
  from: number,
  progress: GlideProgress,
  change: ChangeStart | undefined,
) => Animation | null

/** How an exit behaves in an area that a component owns. */
export interface AreaExit {
  /**
   * The exiting element keeps its space while it conceals and gives it up in
   * one layout when the exit ends, for an area that the content after it lies
   * outside: that content then takes its final place at once.
   */
  readonly keepsSpace: true
  /**
   * For an area that paints a surface, such as a background or a border:
   * `paintedSurface`. The area's own end edge is then clipped with the
   * conceal, so the surface ends where the element shows.
   */
  readonly surface?: SurfaceClip
}

/**
 * The opaque handle `useAnimatedLayout` returns. A component that receives it
 * reports its size changes to the handle's container, the area the glide
 * stays inside.
 */
export interface AnimatedLayout {
  /**
   * A brand that is never present, so the handle types of the package and a
   * swizzled copy match.
   */
  readonly '@astryxdesign/core/animated-layout/v1'?: never
}

/** The container a handle reads, or null for a value that is not a handle. */
export function readArea(handle: AnimatedLayout): Element | null {
  const read = (handle as { readonly [AREA]?: unknown })[AREA]
  return typeof read === 'function' ? (read as () => Element | null)() : null
}

/** The exit a component gave its own handle, or null (an app's handle). */
export function readAreaExit(handle: AnimatedLayout): AreaExit | null {
  const read = (handle as { readonly [AREA_EXIT]?: unknown })[AREA_EXIT]
  return typeof read === 'object' && read != null ? (read as AreaExit) : null
}

/**
 * A handle over `area` (the container element, read when a change runs). A
 * handle that a List may receive carries `listCalls`. A component that owns
 * the area can give `exit`; a handle from `useAnimatedLayout` never has one.
 */
export function createAnimatedLayout(
  area: () => Element | null,
  listCalls?: ListLayoutCalls,
  exit?: AreaExit,
): AnimatedLayout {
  // Not enumerable and frozen: the handle shows no fields to a caller.
  const handle = Object.defineProperty({}, AREA, { value: area })
  if (exit != null)
    Object.defineProperty(handle, AREA_EXIT, { value: exit })
  // The calls a List makes ride on the handle, so a List given no handle
  // loads none of this module (motion/listLayoutKey.ts).
  if (listCalls != null)
    Object.defineProperty(handle, LIST_LAYOUT, { value: listCalls })
  return Object.freeze(handle)
}

export function areaOf(handle: AnimatedLayout, element: Element): Element | null {
  const area = readArea(handle)
  return area != null && area !== element && area.contains(element)
    ? area
    : null
}
