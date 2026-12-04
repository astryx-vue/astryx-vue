/**
 * @file focusReveal.ts
 * @input 焦点归还的目标元素
 * @output revealReturnTarget：被页面滚出视野的 Tab 停靠点打开者，焦点回来时只滚到刚好看见
 * @position 浮层关闭时的焦点归还（layer/layerFocusReturn.ts、useRestoreFocus）在不滚动的聚焦之后调用
 */

import { FOCUSABLE_SELECTOR, isTabStop } from '../../layer/focus.js'
import { SCROLLABLE_OVERFLOW } from '../../utils/scrollView.js'

/**
 * 一次滚动能不能让元素整个露出来，同时不挪动人滚不回去的内容。
 * 元素要放得进视口，也要放得进每个人能滚的滚动容器。`scrollIntoView` 也会滚 `overflow: hidden` 的盒子
 * （轮播的轨道、截断文字的外壳），所以这种盒子在那条轴上必须已经露出滚动之后还留在里面的东西：
 * 元素自己，或者两者之间最近的、人能滚的滚动容器（比如对话框被裁的外框里那个能滚的正文）。
 */
function fitsVisibleArea(element: HTMLElement): boolean {
  const doc = element.ownerDocument
  const view = doc.defaultView
  if (view == null)
    return false
  const box = element.getBoundingClientRect()
  let shown: DOMRect = box
  const viewport = view.visualViewport
  if (box.width > (viewport?.width ?? view.innerWidth) || box.height > (viewport?.height ?? view.innerHeight))
    return false
  for (let scroller = element.parentElement; scroller != null; scroller = scroller.parentElement) {
    const style = view.getComputedStyle(scroller)
    const scrollsX = SCROLLABLE_OVERFLOW.has(style.overflowX)
    const scrollsY = SCROLLABLE_OVERFLOW.has(style.overflowY)
    if ((scrollsX && box.width > scroller.clientWidth) || (scrollsY && box.height > scroller.clientHeight))
      return false
    // 浮层开着时滚动锁可能把页面自己的 overflow 藏起来，页面仍然是人会滚的那个。
    if (scroller === doc.documentElement || scroller === doc.body)
      continue
    const clip = scroller.getBoundingClientRect()
    if (
      (style.overflowX === 'hidden' && (shown.left < clip.left || shown.right > clip.right))
      || (style.overflowY === 'hidden' && (shown.top < clip.top || shown.bottom > clip.bottom))
    ) {
      return false
    }
    if (scrollsX || scrollsY)
      shown = clip
  }
  return true
}

/**
 * 焦点归还的目标拿着焦点、是 Tab 停靠点、放得进可见区域却没有整个露出来时，把它滚到最近的边上刚好看见。
 *
 * 不是 Tab 停靠点的目标永远不滚：WebKit 会把轻点按钮时落到的最近可聚焦祖先（如 `tabindex="-1"` 的主区域）
 * 记成打开者，露出那个区域会把页面卷回它的顶边。比可见区域还大的、被 `overflow: hidden` 的盒子裁掉的，也不滚。
 * 可编辑区域和带控件的媒体元素有的引擎报负的 `tabIndex`，但它们仍是 Tab 停靠点，所以按属性判断。
 */
export function revealReturnTarget(element: HTMLElement): void {
  if (
    element.ownerDocument.activeElement !== element
    || !element.matches(FOCUSABLE_SELECTOR)
    || !isTabStop(element)
    || typeof element.scrollIntoView !== 'function'
    || !fitsVisibleArea(element)
  ) {
    return
  }
  // 已经整个露出来的元素，最近边对齐的滚动什么都不动。
  element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
