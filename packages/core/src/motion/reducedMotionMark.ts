/**
 * @file reducedMotionMark.ts
 * @input Whether a theme reduces motion for everyone
 * @output reducedMotionMarkProps and setRootReducedMotionMark, which write the
 *   mark, themeReducesMotion, which reads it, themeReducesMotionKey,
 *   through which Theme passes the same answer to code that holds no element,
 *   and reducesMotion, the script readers' rule: the person's setting or the
 *   mark. It loads no animator, so a reader on every page stays light
 * @position Owner module of the private reduced-motion attribute: the only
 *   file that writes its name. A theme that reduces motion for everyone
 *   spreads the mark on its root, and the root theme sets it on `<html>`; the
 *   animator and reducedMotionFade read it as the person's Reduce Motion
 *   setting. No package entry exports it.
 */

import type { ComputedRef, InjectionKey } from 'vue'

const REDUCED_MOTION = 'data-astryx-reduced-motion'

/**
 * Whether a Theme around reduces motion for everyone. Theme provides it; a
 * nested Theme keeps an ancestor's `true`. Read it through useReducesMotion.
 */
export const themeReducesMotionKey: InjectionKey<ComputedRef<boolean>> = Symbol('astryx-theme-reduces-motion')

/** Spread on a theme's root when the theme reduces motion for everyone. */
export function reducedMotionMarkProps(
  isMarked: boolean,
): Readonly<Record<string, string>> {
  return isMarked ? { [REDUCED_MOTION]: '' } : {}
}

/**
 * Marks or unmarks `<html>` for the root theme, so a layer portaled outside
 * the theme's root reads the mark too.
 */
export function setRootReducedMotionMark(
  root: HTMLElement,
  isMarked: boolean,
): void {
  if (isMarked) {
    root.setAttribute(REDUCED_MOTION, '')
  }
  else {
    root.removeAttribute(REDUCED_MOTION)
  }
}

/**
 * Whether the theme `element` is in reduces motion for everyone: its root,
 * or `<html>` for the root theme, carries the mark.
 */
export function themeReducesMotion(
  element: Element | null | undefined,
): boolean {
  return element?.closest?.(`[${REDUCED_MOTION}]`) != null
}

/**
 * Whether motion is reduced for `element`: the person's Reduce Motion setting,
 * read in the element's own window, or a theme's `reducedMotion: 'always'`
 * mark on the element or an ancestor (`<html>` for the root theme). Script
 * code that holds an element decides Reduce Motion here; code that holds none
 * uses useReducesMotion.
 */
export function reducesMotion(element?: Element | null): boolean {
  const view = element?.ownerDocument?.defaultView
    ?? (typeof window === 'undefined' ? null : window)
  return view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    || themeReducesMotion(element)
}
