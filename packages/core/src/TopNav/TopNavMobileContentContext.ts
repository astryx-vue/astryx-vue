import type { ComputedRef, InjectionKey } from 'vue'
import { inject } from 'vue'

/**
 * AppShell 传给 TopNav 的隐藏区域状态，用于在窄屏抽屉和菜单按钮中
 * 排除被 `hiddenRegions` 隐藏的区域，同时保持已挂载节点的状态。
 */
export interface TopNavHiddenRegions {
  readonly isOwnContentHidden: boolean
  readonly isContentHidden: boolean
  /** 移动端 AppShell 抽屉宿主机是否处于激活状态（隐藏区域清空抽屉时仍保持挂载）。 */
  readonly isShellActive: boolean
}

export const topNavMobileContentKey: InjectionKey<ComputedRef<TopNavHiddenRegions>> = Symbol('astryx-top-nav-mobile-content')

export function useTopNavHiddenRegions(): ComputedRef<TopNavHiddenRegions> | null {
  return inject(topNavMobileContentKey, null)
}
