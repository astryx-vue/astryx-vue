<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useActiveModalOutlet } from '../layer/modalOutlet.js'
import { toastStore } from './store.js'
import { announceToastOnce } from './toastAnnounce.js'

import '../../styles/layer.css'
import '../../styles/toast-plain-fallback.css'

/**
 * 视口下载失败时的兜底：每条等着的提示只显示正文纯文字，叠在页面底部的顶层里。
 *
 * 文字本身不带 live 角色，通过共用的播报区域念一次（错误提示用 assertive）。
 * 打开的模态对话框会让页面其它部分不可交互，所以文字挂进最新打开的那个对话框。
 * 自动消失的提示到时间就关掉；视口加载出来后这里卸载，由视口接着显示，不再念第二遍。
 */

const toasts = computed(() => toastStore.toasts.filter(toast => !toast.isExiting))
const hasToasts = computed(() => toasts.value.length > 0)

const activeModal = useActiveModalOutlet()
const mountTarget = computed<string | HTMLElement>(() => activeModal.value ?? 'body')
const stripRef = ref<HTMLElement | null>(null)

/**
 * 重新进一次顶层，排到此刻所有顶层元素（包括刚打开的模态框）上面。
 * 节点被搬动后浏览器会关掉 popover，这里也负责重新打开；不支持时什么也不做。
 */
function enterTopLayer(): void {
  const strip = stripRef.value
  if (strip == null || typeof strip.showPopover !== 'function')
    return
  try {
    if (strip.matches(':popover-open'))
      strip.hidePopover()
    strip.showPopover()
  }
  catch {
    // 引擎不支持顶层，文字留在原处。
  }
}

watch([stripRef, mountTarget], enterTopLayer, { flush: 'post' })

// 挂进文档以后才知道它在不在模态框里，播报要写进对应的区域。
function announceShown(): void {
  for (const toast of toasts.value) {
    const element = stripRef.value?.querySelector(`[data-toast-id="${CSS.escape(toast.id)}"]`)
    if (element != null)
      announceToastOnce(toast, element)
  }
}

onMounted(announceShown)
watch(
  () => toasts.value.map(toast => `${toast.id}:${toast.revision}:${toast.isAnnounced === true}`).join(','),
  announceShown,
  { flush: 'post' },
)

// 每条自动消失的提示按自己的时长计时；同一个 `uniqueID` 覆盖一次就重新计时。
const timers = new Map<string, ReturnType<typeof setTimeout>>()

watch(
  () => toasts.value.filter(toast => toast.isAutoHide).map(toast => `${toast.id}:${toast.revision}`).join(','),
  (keys) => {
    const live = new Set(keys.split(','))
    for (const [key, timer] of timers) {
      if (live.has(key))
        continue
      clearTimeout(timer)
      timers.delete(key)
    }
    for (const toast of toasts.value) {
      const key = `${toast.id}:${toast.revision}`
      if (!toast.isAutoHide || timers.has(key))
        continue
      timers.set(key, setTimeout(() => {
        timers.delete(key)
        toastStore.requestClose(toast.id, 'auto')
      }, toast.autoHideDuration))
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  for (const timer of timers.values())
    clearTimeout(timer)
  timers.clear()
})
</script>

<template>
  <Teleport v-if="hasToasts" :to="mountTarget">
    <div ref="stripRef" class="astryx-toast-plain-fallback astryx-layer" popover="manual">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :data-toast-id="toast.id"
        class="astryx-toast-plain-fallback__toast"
      >
        {{ toast.body }}
      </div>
    </div>
  </Teleport>
</template>
