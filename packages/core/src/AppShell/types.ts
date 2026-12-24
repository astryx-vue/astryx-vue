import type { VNodeChild } from 'vue'
import type { SpacingStep } from '../Stack/types.js'

export type AppShellVariant = 'wash' | 'surface' | 'section' | 'elevated'
export type AppShellHeight = 'fill' | 'auto'
export type AppShellBreakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'none'

export interface AppShellMobileNav {
  /** 小于这个宽度时收起侧栏。 @default 'md' */
  breakpoint?: AppShellBreakpoint
  /** 受控的抽屉开关。 */
  isOpen?: boolean
  /** 窄屏时要不要自动放开关。 @default true */
  hasToggle?: boolean
  /**
   * 服务端渲染时是否按手机布局出页面，菜单开关也一并带上。
   * 不传时，宽屏布局先出，手机上要等脚本跑起来才换成手机布局。`breakpoint` 为 `none` 时忽略。
   * 可以从 User-Agent 或设备探测 cookie 推出来再传下来。
   */
  defaultIsMobile?: boolean
}

export type AppShellHiddenRegion = 'topNav' | 'sideNav'

export interface AppShellProps {
  /** @default 'elevated' */
  variant?: AppShellVariant
  /** 正文区内边距，用间距刻度。不传则贴边。 */
  contentPadding?: SpacingStep
  /** @default 'fill' */
  height?: AppShellHeight
  /**
   * false 关掉移动导航。对象用来改断点和开关。
   * 自定义抽屉用 mobileNav 插槽。
   */
  mobileNav?: false | AppShellMobileNav
  /**
   * 在不卸载的前提下隐藏导航区域（例如专注模式）。
   * 隐藏区域不占空间、标记为 `inert` 且保留内部状态；焦点在其中时移至主内容。
   */
  hiddenRegions?: ReadonlyArray<AppShellHiddenRegion>
}

export interface AppShellSlots {
  default?: () => VNodeChild
  topNav?: () => VNodeChild
  sideNav?: () => VNodeChild
  banner?: () => VNodeChild
  mobileNav?: () => VNodeChild
}

export interface AppShellEmits {
  mobileNavOpenChange: [isOpen: boolean]
}
