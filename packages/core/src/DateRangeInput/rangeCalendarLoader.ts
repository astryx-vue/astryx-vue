import type { Component, ShallowRef } from 'vue'
import { createSurfaceLoader } from './surfaceLoader.js'

/** 弹层里的月历。 */
export const rangeCalendarLoader = createSurfaceLoader(
  () => import('./RangeCalendar.vue'),
  'The calendar could not load. Reload the page if it doesn\'t come back.',
)

/** 粗指针下选范围的底部面板。 */
export const rangeSheetLoader = createSurfaceLoader(
  () => import('./DateRangeSheet.vue'),
  'The date range sheet could not load. The next open tries again.',
)

/** 加载好以后是弹层月历组件。 */
export const rangeCalendar: ShallowRef<Component | null> = rangeCalendarLoader.component

export const loadRangeCalendar = rangeCalendarLoader.load

export const isRangeCalendarLoaded = rangeCalendarLoader.isLoaded
