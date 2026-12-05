export type SkeletonRadius = 'none' | 0 | 1 | 2 | 3 | 4 | 'rounded'
export type SkeletonSizeValue = number | string

export interface SkeletonProps {
  /** Height of the skeleton. Numbers are interpreted as pixels. @default '100%' */
  height?: SkeletonSizeValue
  /** Index used to stagger the pulse: it starts 1000 ms + 100 ms × index after mount. @default 0 */
  index?: number
  /** Border radius using the Astryx radius scale. 4 maps to the container radius, the same as 3. @default 3 */
  radius?: SkeletonRadius
  /** Width of the skeleton. Numbers are interpreted as pixels. @default '100%' */
  width?: SkeletonSizeValue
}
