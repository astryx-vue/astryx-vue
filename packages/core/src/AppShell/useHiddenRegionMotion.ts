import type { Ref } from 'vue'
import { watch } from 'vue'
import { createAnimatedLayout, reportLayoutEdge } from '../motion/layout/index.js'

export interface HiddenRegionMotionElements {
  root: Ref<HTMLElement | null>
  topNavRegion: Ref<HTMLElement | null>
  mobileBar: Ref<HTMLElement | null>
  sideNav: Ref<HTMLElement | null>
  isTopNavHidden: Ref<boolean>
  isSideNavHidden: Ref<boolean>
}

/**
 * 在 `hiddenRegions` 切换前后播放顶栏、手机栏、侧栏的边缘显隐动效，
 * 使区域的收起/展开与主内容区的尺寸变化同步在同一条时钟上。
 */
export function useHiddenRegionMotion(options: HiddenRegionMotionElements): void {
  const layout = createAnimatedLayout(() => options.root.value)
  const topNavEdge = reportLayoutEdge(layout, () => options.topNavRegion.value, { edge: 'block-end' })
  const mobileBarEdge = reportLayoutEdge(layout, () => options.mobileBar.value, { edge: 'block-end' })
  const sideNavEdge = reportLayoutEdge(layout, () => options.sideNav.value, { edge: 'inline-end' })

  watch(
    options.isTopNavHidden,
    () => topNavEdge.measureBefore(),
    { flush: 'pre' },
  )
  watch(
    options.isTopNavHidden,
    () => topNavEdge.animate(),
    { flush: 'post' },
  )

  watch(
    options.isSideNavHidden,
    () => {
      sideNavEdge.measureBefore()
      mobileBarEdge.measureBefore()
    },
    { flush: 'pre' },
  )
  watch(
    options.isSideNavHidden,
    () => {
      sideNavEdge.animate()
      mobileBarEdge.animate()
    },
    { flush: 'post' },
  )
}
