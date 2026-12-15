import type { Component } from 'vue'
import { markRaw, shallowRef } from 'vue'

/**
 * 视口里渲染每条提示用的卡片（`Toast.vue`），和视口一起按需加载。
 *
 * 卡片也从 `Toast` 入口公开导出。视口静态引入它的话，打包时卡片会和 `ToastViewport`
 * 入口落进同一个文件，使用方的打包器就没法把它拆出去，页面首屏照样要加载卡片、按钮、
 * 图标和滑动手势。所以视口通过这里拿卡片，卡片自己单独成块。
 */
export const toastCard = shallowRef<Component | null>(null)

/** 加载卡片。已经加载好时立刻完成；失败时抛出，下次调用重新请求。 */
export async function loadToastCard(): Promise<void> {
  toastCard.value ??= markRaw((await import('./Toast.vue')).default)
}
