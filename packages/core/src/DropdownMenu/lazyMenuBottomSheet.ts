import type { ShallowRef } from 'vue'
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { preloadBottomSheet } from '../BottomSheet/lazyBottomSheet.js'
import { useCompactDefinition } from '../Theme/compactDefinition.js'
import { matchesMediaQuery } from '../utils/coarsePointer.js'

/** 只在底部面板真正进入组件树时请求；普通 popover 菜单不会触发这次 import。 */
export { LazyBottomSheet as MenuBottomSheet, preloadBottomSheet } from '../BottomSheet/lazyBottomSheet.js'

/**
 * 在页面加载完成且浏览器空闲时执行 `load`，用于紧凑触屏下预热按需底部弹层。
 * 没有 `requestIdleCallback` 时退回短定时器；返回取消函数。
 */
export function lazyLoadWhenIdle(load: () => void): () => void {
  let cancel = (): void => {}
  const startWhenIdle = (): void => {
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(load, { timeout: 5000 })
      cancel = () => window.cancelIdleCallback(handle)
    }
    else {
      const handle = window.setTimeout(load, 1)
      cancel = () => window.clearTimeout(handle)
    }
  }
  if (document.readyState === 'complete') {
    startWhenIdle()
  }
  else {
    window.addEventListener('load', startWhenIdle, { once: true })
    cancel = () => window.removeEventListener('load', startWhenIdle)
  }
  return () => cancel()
}

/**
 * 管理底部弹层的按需加载意图：首次交互意图（鼠标/笔悬停、按下、聚焦或打开）时触发；
 * 紧凑触屏下在页面空闲后预热。`presentation === 'popover'` 时不做任何加载。
 */
export function useSheetIntent(options: {
  isEnabled: () => boolean
  isOpen: () => boolean
}): {
  hasIntent: ShallowRef<boolean>
  start: () => void
  onPointerEnter: (event: PointerEvent) => void
} {
  const compact = useCompactDefinition()
  const hasIntent = shallowRef(false)
  let cancelIdle: (() => void) | null = null

  function start(): void {
    if (!options.isEnabled() || hasIntent.value)
      return
    hasIntent.value = true
    // 打开时即将挂载的 LazyBottomSheet 会自行加载并上报失败；此处只在打开前预热。
    if (!options.isOpen())
      void preloadBottomSheet()
  }

  function onPointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'touch')
      start()
  }

  watch(options.isOpen, (open) => {
    if (open)
      start()
  }, { immediate: true, flush: 'sync' })

  onMounted(() => {
    if (
      options.isEnabled()
      && typeof window !== 'undefined'
      && matchesMediaQuery(window, compact.value.coarsePointerQuery)
    ) {
      cancelIdle = lazyLoadWhenIdle(start)
    }
  })

  onBeforeUnmount(() => {
    cancelIdle?.()
    cancelIdle = null
  })

  return { hasIntent, start, onPointerEnter }
}
