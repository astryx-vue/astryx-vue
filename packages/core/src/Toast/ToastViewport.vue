<script setup lang="ts">
import type { ToastPlacement } from './types.js'
import { computed, onMounted, shallowRef, watch } from 'vue'
import { toastStore } from './store.js'
import { announceToastOnce } from './toastAnnounce.js'
import ToastPlainFallback from './ToastPlainFallback.vue'
import {
  isToastViewportFailed,
  preloadToastViewportWhenIdle,
  requestToastViewport,
  toastViewportSurface,
} from './toastViewportLoader.js'

/**
 * 提示视口的入口。真正的视口（提示栈、卡片、滑动手势）单独下载：第一条提示出现，
 * 或页面加载完且浏览器空闲时才加载。加载之前页面上没有视口，也没有空区域；
 * 这期间来的提示留在 store 里等着，加载好就显示。下载失败时先显示纯文字兜底。
 */
const props = defineProps<{
  placement?: ToastPlacement
}>()

// 服务端和水合时都不渲染视口，挂载以后才接上，两边渲染结果一致。
const isMounted = shallowRef(false)
const surface = computed(() => isMounted.value ? toastViewportSurface.value : null)

function hasToasts(): boolean {
  return toastStore.toasts.some(toast => !toast.isExiting)
}

onMounted(() => {
  isMounted.value = true
  preloadToastViewportWhenIdle()
  if (hasToasts())
    requestToastViewport()
})

// 每来一条新提示（`uniqueID` 覆盖也算）都要一次视口，下载失败后下一条提示会再试。
watch(
  () => toastStore.toasts.filter(toast => !toast.isExiting).map(toast => `${toast.id}:${toast.revision}`),
  (next, previous) => {
    const before = new Set(previous)
    if (isMounted.value && next.some(key => !before.has(key)))
      requestToastViewport()
  },
)

// 视口出现时已经在等的提示，由共用的播报区域念：视口的 live 区域和文字一起出现，
// 很多读屏软件不念。念过的提示，卡片就不再带 live 角色。
watch(surface, (next, previous) => {
  if (next == null || previous != null)
    return
  for (const toast of toastStore.toasts)
    announceToastOnce(toast)
}, { flush: 'pre' })
</script>

<template>
  <component :is="surface" v-if="surface" :placement="props.placement" />
  <ToastPlainFallback v-else-if="isMounted && isToastViewportFailed" />
</template>
