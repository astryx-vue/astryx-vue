import type { Component, ShallowRef } from 'vue'
import { shallowRef } from 'vue'
import { devWarn } from '../composables/useDevWarning.js'

/**
 * 日期范围弹层里的月历按需加载：字段第一次有了打开的意图（鼠标或笔移进来、聚焦、按下）才请求，
 * 只放着字段的页面不加载月历。加载好以后 `rangeCalendar` 就是月历组件。
 */
export const rangeCalendar: ShallowRef<Component | null> = shallowRef(null)

let loading: Promise<boolean> | null = null
let hasWarned = false

/**
 * 加载月历，返回是否加载成功。失败时开发期警告一次，并且不记住这次失败，
 * 下一次意图或打开会重新请求。
 */
export function loadRangeCalendar(): Promise<boolean> {
  if (rangeCalendar.value != null)
    return Promise.resolve(true)
  loading ??= import('./RangeCalendar.vue').then(
    (module) => {
      rangeCalendar.value = module.default as Component
      return true
    },
    () => {
      if (!hasWarned) {
        hasWarned = true
        devWarn('DateRangeInput', 'The calendar could not load. Reload the page if it doesn\'t come back.')
      }
      return false
    },
  ).finally(() => {
    loading = null
  })
  return loading
}

/** 月历已经加载好。 */
export function isRangeCalendarLoaded(): boolean {
  return rangeCalendar.value != null
}
