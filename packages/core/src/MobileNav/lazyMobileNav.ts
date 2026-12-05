import type { Component } from 'vue'
import { shallowRef } from 'vue'
import { createDevWarnings } from '../composables/internal/devWarnings.js'

/**
 * @file lazyMobileNav.ts
 * @input 打开意图（悬停、聚焦、按下切换按钮）或一次打开请求
 * @output `loadMobileNavDrawer`、`loadedMobileNav`、`loadMobileNavOnHover`
 * @position AppShell 和 TopNav 的窄屏抽屉按需加载：抽屉模块（层管理、焦点圈定、
 *   入场输入遮挡）只在第一次打开意图或打开时请求，一直不打开抽屉的页面不加载它。
 *   只在浏览器里由交互触发，服务端渲染和水合时始终是占位。
 */

/** 已加载的抽屉组件；没加载完是 `null`。 */
export const loadedMobileNav = shallowRef<Component | null>(null)

const warn = createDevWarnings()
let pending: Promise<boolean> | null = null

type DrawerImport = () => Promise<{ default: Component }>

function importMobileNav(): Promise<{ default: Component }> {
  return import('./MobileNav.vue')
}

let importDrawer: DrawerImport = importMobileNav

/**
 * 开始加载抽屉，同时只有一次请求。加载失败返回 `false`（开发构建里警告一次），
 * 切换按钮和页面照常可用，下一次打开意图会重新请求。
 */
export function loadMobileNavDrawer(): Promise<boolean> {
  if (pending == null && loadedMobileNav.value != null)
    return Promise.resolve(true)
  pending ??= importDrawer().then(
    (module) => {
      loadedMobileNav.value = module.default
      return true
    },
    () => {
      pending = null
      warn('MobileNav', 'The navigation drawer could not load. The next open tries again.', 'drawer-load-failed')
      return false
    },
  )
  return pending
}

/** 鼠标或笔悬停时预加载。触摸自己有 pointerdown，那一下才开始加载。 */
export function loadMobileNavOnHover(event: PointerEvent): void {
  if (event.pointerType !== 'touch')
    void loadMobileNavDrawer()
}

/** 只给测试用：回到没加载过的状态，可以换掉加载函数。 */
export function resetMobileNavDrawerForTest(importer: DrawerImport = importMobileNav): void {
  loadedMobileNav.value = null
  pending = null
  importDrawer = importer
}
