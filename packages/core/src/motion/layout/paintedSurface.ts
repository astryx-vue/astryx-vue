/**
 * @file paintedSurface.ts
 * @input An exiting element, its area and the edge it conceals to
 * @output `paintedSurface`: a kept-space exit's `surface` for an area that
 *   paints one (a background or a border)
 * @position Internal to motion/layout; split from upstream
 *   motion/animatedLayout.ts. Only a component whose area paints a surface
 *   imports it, so other pages do not load the clip.
 */

import type { SurfaceClip } from './handle'
import { extentOf, pxClip } from './edge'
import { safeAnimate } from './play'
import { round, sampleKeyframes } from './timing'

/**
 * Clips the area's own end edge with the exit's conceal, so the surface ends
 * where the element shows. It reads before the exit's first write, so a
 * painted close lays out no more often than an unpainted one. The clip holds
 * its last frame until `releaseLayoutExit`, so the layout that hides the
 * element lands with the surface at its final size.
 */
export const paintedSurface: SurfaceClip = (element, area, edge) => {
  const radius
    = area.ownerDocument.defaultView?.getComputedStyle(area).borderRadius ?? ''
  const isSquare = radius
    .split(/[\s/]+/)
    .every(corner => !(Number.parseFloat(corner) > 0))
  const extent = extentOf(element, edge)
  return (rtl, from, progress, change) =>
    safeAnimate(
      area,
      sampleKeyframes(progress, (remaining) => {
        const inset = pxClip(edge, round((1 - from * remaining) * extent), rtl)
        return {
          clipPath: isSquare ? inset : `${inset.slice(0, -1)} round ${radius})`,
        }
      }),
      { duration: progress.durationMs, easing: 'linear', fill: 'forwards' },
      change,
    )
}
