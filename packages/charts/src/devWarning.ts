import { devWarn } from '@astryx-vue/core'

const warned = new Set<string>()

/**
 * 开发期警告，同一个 `id` 在整个页面里只打一次。生产构建里 `devWarn` 什么也不做。
 * 给标记工厂这类没有组件实例的地方用。
 */
export function warnOnce(id: string, component: string, message: string): void {
  if (warned.has(id))
    return
  warned.add(id)
  devWarn(component, message)
}
