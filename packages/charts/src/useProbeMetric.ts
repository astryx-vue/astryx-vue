import type { ShallowRef } from 'vue'
import { observeResize } from '@astryx-vue/core/internal/touch'
import { onScopeDispose, shallowRef } from 'vue'

export interface UseProbeMetricReturn<T> {
  value: ShallowRef<T>
  probeRef: (probe: unknown) => void
}

/**
 * 从隐藏探针元素读取主题解析后的度量值：绑定时读一次，探针子节点尺寸变化时再读。
 * 读取返回 `undefined` 或与当前值相等时不触发更新。
 */
export function useProbeMetric<T>(
  initial: T,
  read: (probe: Element) => T | undefined,
  equals: (a: T, b: T) => boolean,
): UseProbeMetricReturn<T> {
  const value = shallowRef<T>(initial)
  let stops: (() => void)[] = []

  function cleanup(): void {
    for (const stop of stops)
      stop()
    stops = []
  }

  function probeRef(probe: unknown): void {
    cleanup()
    const node = probe instanceof Element ? probe : null
    if (!node || typeof ResizeObserver === 'undefined')
      return
    const update = (): void => {
      const next = read(node)
      if (next !== undefined && !equals(value.value, next))
        value.value = next
    }
    // 核心观察器会在注册时立刻传入没有 contentRect 的回调，跳过那一次并在注册完后统一首读。
    stops = Array.from(node.children, child =>
      observeResize(child, (entry) => {
        if (entry.contentRect)
          update()
      }))
    update()
  }

  onScopeDispose(cleanup)

  return { value, probeRef }
}
