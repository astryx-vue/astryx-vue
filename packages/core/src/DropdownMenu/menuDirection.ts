/**
 * @file menuDirection.ts
 * @output readMenuDirection：元素当前的书写方向；submenuOpenKey / submenuCloseKey：
 *   打开和退回子菜单的方向键
 * @position DropdownMenu、ContextMenu 和它们的子菜单共用。菜单挂到 body 外层时，
 *   打开那一刻把触发处的方向写到浮层的 `dir` 上，里面按 `:dir(rtl)` 翻转的箭头、
 *   打开键和飞出的一侧就都跟着菜单自己的方向，而不是页面根上的方向。
 */

import { isRtlElement } from '../utils/isRtlElement.js'

export type MenuDirection = 'ltr' | 'rtl'

/** 元素按计算样式的方向；拿不到元素（服务端、尚未挂载）时答 `undefined`。 */
export function readMenuDirection(element: HTMLElement | null | undefined): MenuDirection | undefined {
  if (element == null || typeof window === 'undefined')
    return undefined
  return isRtlElement(element) ? 'rtl' : 'ltr'
}

/** 朝子菜单飞出那一侧的方向键：从左往右是右键，从右往左是左键。 */
export function submenuOpenKey(element: HTMLElement | null | undefined): 'ArrowRight' | 'ArrowLeft' {
  return readMenuDirection(element) === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
}

/** 退回上一层的方向键，和打开键相反。 */
export function submenuCloseKey(element: HTMLElement | null | undefined): 'ArrowRight' | 'ArrowLeft' {
  return readMenuDirection(element) === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
}
