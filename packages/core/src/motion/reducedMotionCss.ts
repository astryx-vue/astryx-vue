/**
 * @file reducedMotionCss.ts
 * @input None
 * @output reducedMotionFadeConsts (the Reduced Motion cross-fade's duration
 *   and easing) and reducedMotionKeys (its two media queries, as component
 *   CSS spells them)
 * @position The CSS side of the Reduced Motion policy (reducedMotion.ts).
 *   styles/motion.css declares the same fade as `--_astryx-reduced-motion-fade-*`
 *   for component CSS to read under the fade query
 *
 * Constants, not theme variables: no theme lengthens the fade. They equal
 * `timing.reducedMotionCrossFadeMs` and `timing.curves.move`, which
 * reducedMotion.test.ts checks; reducedMotionCss.test.ts holds motion.css and
 * every component stylesheet to them.
 */

export const reducedMotionFadeConsts = {
  /** The cross-fade under Reduce Motion, on every pointer. */
  duration: '200ms',
  /** Core Animation's easeInOut. */
  easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
} as const

/**
 * The Reduce Motion media query, spelled once: under Reduce Motion every
 * pointer fades. Component CSS spells it literally.
 */
export const reducedMotionKeys = {
  reduce: '@media (prefers-reduced-motion: reduce)',
  /** @deprecated 兼容尚未迁移的外部测试；新样式统一使用 `reduce`。 */
  fade: '@media (prefers-reduced-motion: reduce) and (pointer: coarse)',
  /** @deprecated 兼容尚未迁移的外部测试；新样式统一使用 `reduce`。 */
  instant: '@media (prefers-reduced-motion: reduce) and (not (pointer: coarse))',
} as const
