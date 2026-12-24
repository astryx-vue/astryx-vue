import type { InjectionKey } from 'vue'

/**
 * AppShell 提供给 MobileNav 抽屉的焦点回退信息：
 * 隐藏导航区域导致抽屉变空且菜单按钮消失时，把焦点交给主内容区域。
 */
export interface AppShellDrawerFocus {
  main: () => HTMLElement | null
  isDrawerEmpty: () => boolean
}

export const appShellDrawerFocusKey: InjectionKey<AppShellDrawerFocus> = Symbol('astryx-app-shell-drawer-focus')
