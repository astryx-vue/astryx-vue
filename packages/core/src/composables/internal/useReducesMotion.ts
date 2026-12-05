import type { ComputedRef } from 'vue'
import { computed, inject } from 'vue'
import { themeReducesMotionKey } from '../../motion/reducedMotionMark.js'
import { useMediaQuery } from '../useMediaQuery.js'

/**
 * Whether motion is reduced here, for code that holds no element: the
 * person's Reduce Motion setting, followed live, or a Theme around that sets
 * `motion.reducedMotion: 'always'`. Code that holds an element reads the
 * theme's DOM mark instead (themeReducesMotion).
 */
export function useReducesMotion(): ComputedRef<boolean> {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const theme = inject(themeReducesMotionKey, null)
  return computed(() => prefersReducedMotion.value || theme?.value === true)
}
