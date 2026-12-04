/**
 * 焦点归还后把打开者露出来（上游 utils/focusReturn.ts 的 `revealReturnTarget`）。
 *
 * 归还焦点本身不滚动页面。打开者是 Tab 能到的控件、放得进可见区域、却被页面滚出了
 * 视野（或只露出一部分）时，把它滚到最近的边上，键盘用户能看见焦点在哪。
 *
 * 不是 Tab 停靠点的目标不滚：WebKit 会把轻点按钮时最近的可聚焦祖先（比如
 * `tabindex="-1"` 的主区域）记成打开者，滚到它会把页面卷回那个区域的顶边。
 * 比可见区域还大的目标、被 `overflow: hidden` 裁掉的目标也不滚。
 */
import { SCROLLABLE_OVERFLOW } from '../utils/scrollView.js'
import { FOCUSABLE_SELECTOR } from './focus.js'

/** Tab 能到它：本身可聚焦，也没有负的 tabindex 把它移出顺序。 */
function isTabStop(element: HTMLElement): boolean {
  const attribute = element.getAttribute('tabindex')
  if (attribute != null && Number.parseInt(attribute, 10) < 0)
    return false
  return element.matches(FOCUSABLE_SELECTOR)
}

function fitsVisibleArea(element: HTMLElement): boolean {
  const doc = element.ownerDocument
  const view = doc.defaultView
  if (view == null)
    return false
  const box = element.getBoundingClientRect()
  const viewport = view.visualViewport
  if (box.width > (viewport?.width ?? view.innerWidth) || box.height > (viewport?.height ?? view.innerHeight))
    return false
  let shown: DOMRect = box
  for (let scroller = element.parentElement; scroller != null; scroller = scroller.parentElement) {
    const style = view.getComputedStyle(scroller)
    const scrollsX = SCROLLABLE_OVERFLOW.has(style.overflowX)
    const scrollsY = SCROLLABLE_OVERFLOW.has(style.overflowY)
    if ((scrollsX && box.width > scroller.clientWidth) || (scrollsY && box.height > scroller.clientHeight))
      return false
    // 滚动锁会在浮层打开期间藏起页面自己的溢出，页面仍是人用的滚动容器。
    if (scroller === doc.documentElement || scroller === doc.body)
      continue
    const clip = scroller.getBoundingClientRect()
    if ((style.overflowX === 'hidden' && (shown.left < clip.left || shown.right > clip.right))
      || (style.overflowY === 'hidden' && (shown.top < clip.top || shown.bottom > clip.bottom))) {
      return false
    }
    if (scrollsX || scrollsY)
      shown = clip
  }
  return true
}

/** 焦点在 `element` 上、它是 Tab 停靠点并且放得进可见区域时，把它滚到最近的边上。 */
export function revealReturnTarget(element: HTMLElement): void {
  if (element.ownerDocument.activeElement !== element
    || !isTabStop(element)
    || typeof element.scrollIntoView !== 'function'
    || !fitsVisibleArea(element)) {
    return
  }
  element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
