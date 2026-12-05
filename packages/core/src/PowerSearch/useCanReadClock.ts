import type { Ref } from 'vue'
import { getCurrentInstance, onMounted, shallowRef } from 'vue'

/**
 * 能不能在渲染里读当前时间。服务端渲染和接管服务端 HTML 的那一趟不能读，否则跨过零点后
 * 两边写出不同的日子；挂载后读到。只在浏览器里直接挂载（没有服务端 HTML 可对）时一开始就能读。
 */
export function useCanReadClock(): Ref<boolean> {
  const isServerOrHydrating = typeof document === 'undefined' || getCurrentInstance()?.vnode.el != null
  const canRead = shallowRef(!isServerOrHydrating)
  onMounted(() => {
    canRead.value = true
  })
  return canRead
}
