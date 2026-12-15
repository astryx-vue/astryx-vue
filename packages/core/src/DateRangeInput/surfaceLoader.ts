import type { Component, ShallowRef } from 'vue'
import { shallowRef } from 'vue'
import { devWarn } from '../composables/useDevWarning.js'

/**
 * 日期范围字段的一个打开表面（弹层月历或底部面板），按需加载：字段第一次有了打开的意图
 * （鼠标或笔移进来、聚焦、按下）才请求，只放着字段的页面不加载。
 */
export interface SurfaceLoader {
  /** 加载好以后是这个表面的组件。 */
  readonly component: ShallowRef<Component | null>
  /**
   * 加载，返回是否加载成功。失败时开发期警告一次，并且不记住这次失败，
   * 下一次意图或打开会重新请求。
   */
  load: () => Promise<boolean>
  /** 已经加载好。 */
  isLoaded: () => boolean
}

export function createSurfaceLoader(
  importer: () => Promise<{ default: unknown }>,
  failureWarning: string,
): SurfaceLoader {
  const component: ShallowRef<Component | null> = shallowRef(null)
  let loading: Promise<boolean> | null = null
  let hasWarned = false

  function load(): Promise<boolean> {
    if (component.value != null)
      return Promise.resolve(true)
    loading ??= importer().then(
      (module) => {
        component.value = module.default as Component
        return true
      },
      () => {
        if (!hasWarned) {
          hasWarned = true
          devWarn('DateRangeInput', failureWarning)
        }
        return false
      },
    ).finally(() => {
      loading = null
    })
    return loading
  }

  return { component, load, isLoaded: () => component.value != null }
}
