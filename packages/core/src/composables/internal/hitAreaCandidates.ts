/**
 * @file hitAreaCandidates.ts
 * @input 页面结构的变化记录，和「这个元素该算给谁」的归属函数
 * @output 页面上可点元素的集合，随变化增量维护
 * @position 内部工具，`hitAreaWatch.ts` 用。
 *
 * 一层界面打开或关闭时，只对新增的子树做匹配、把离开的元素扫掉，不再对整页重新查询。
 * 被看着的控件按它自己的盒子算，所以集合里放的是「归属」：控件里面的可点部件并进控件。
 */
import { INTERACTIVE_SELECTOR } from './hitArea.js'

/** `root` 子树里（含它自己）的可点元素，各自换成它的归属。 */
export function interactiveWithin(root: ParentNode | Element, ownerOf: (element: Element) => Element): Element[] {
  const found = new Set<Element>()
  if (root instanceof Element && root.matches(INTERACTIVE_SELECTOR))
    found.add(ownerOf(root))
  for (const element of root.querySelectorAll(INTERACTIVE_SELECTOR))
    found.add(ownerOf(element))
  return [...found]
}

/**
 * 输入框、数字框和选择器的外框。框里的可点部件（输入框、清除按钮）彼此照常分热区，
 * 外框本身也算一个邻居，所以旁边控件的热区停在外框边上，不伸进框的内边距。
 */
export const FIELD_FRAME_SELECTOR = '.astryx-text-input, .astryx-number-input, .astryx-selector-field'

/**
 * 候选连同它们所在的输入外框。外框每次读的时候重新找，缓存里的元素挪进或挪出外框也跟得上。
 */
export function withFieldFrames(elements: Iterable<Element>, ownerOf: (element: Element) => Element): Set<Element> {
  const found = new Set(elements)
  for (const element of [...found]) {
    const frame = element.closest(FIELD_FRAME_SELECTOR)
    if (frame != null)
      found.add(ownerOf(frame))
  }
  return found
}

/**
 * 轻点能不能落到 `element` 上。手指离一个点不到的邻居更近时，这一下仍归控件：
 * 禁用、在 inert 子树里、`pointer-events: none`、被 visibility 或 content-visibility 藏起来的都点不到。
 * 只有按下时的复查问它；测量不读样式，所以这样的邻居照样让热区停在半路，那一条谁也不接。
 * 透明度不算：画成透明的控件（盖在自己画的框上的原生 input）照样接点击。
 */
export function takesTaps(element: Element): boolean {
  if (element.matches(':disabled') || element.closest('[inert]') != null)
    return false
  const view = element.ownerDocument.defaultView
  if (view == null)
    return true
  const style = view.getComputedStyle(element)
  if (style.pointerEvents === 'none')
    return false
  const probe = element as Element & { checkVisibility?: (options?: { checkVisibilityCSS?: boolean }) => boolean }
  if (typeof probe.checkVisibility === 'function')
    return probe.checkVisibility({ checkVisibilityCSS: true })
  // 没有 checkVisibility 的引擎：它那两项检查从样式里读。
  if (style.visibility === 'hidden' || style.visibility === 'collapse')
    return false
  for (let node = element.parentElement; node != null; node = node.parentElement) {
    if (view.getComputedStyle(node).getPropertyValue('content-visibility') === 'hidden')
      return false
  }
  return true
}

/** 离开文档的元素一次扫掉。 */
export function dropDisconnected(set: Set<Element>): void {
  for (const element of set) {
    if (!element.isConnected)
      set.delete(element)
  }
}

/**
 * 按一批变化更新集合：新增的子树单独匹配，离开的元素扫掉，
 * 改了 `href`、`role`、`tabindex` 这类属性的元素按新属性重新判断。
 */
export function applyMutations(set: Set<Element>, records: readonly MutationRecord[], ownerOf: (element: Element) => Element): void {
  for (const record of records) {
    if (record.type === 'childList') {
      for (const node of record.addedNodes) {
        if (node instanceof Element)
          interactiveWithin(node, ownerOf).forEach(element => set.add(element))
      }
      continue
    }
    const target = record.target
    if (!(target instanceof Element))
      continue
    const owner = ownerOf(target)
    if (target.matches(INTERACTIVE_SELECTOR))
      set.add(owner)
    else if (owner === target)
      set.delete(target)
  }
  dropDisconnected(set)
}

/**
 * 一个控件开始被看着：它里面的可点部件并成它自己，已经在集合里的子元素去掉。
 * 只处理它这棵子树，不碰页面上的其他元素。
 */
export function groupUnder(set: Set<Element>, element: Element): void {
  let found = element.matches(INTERACTIVE_SELECTOR)
  for (const candidate of set) {
    if (candidate !== element && element.contains(candidate)) {
      set.delete(candidate)
      found = true
    }
  }
  if (found || element.querySelector(INTERACTIVE_SELECTOR) != null)
    set.add(element)
}

/** 一个控件不再被看着：它的子树里的可点元素各自回到集合里。 */
export function ungroup(set: Set<Element>, element: Element, ownerOf: (element: Element) => Element): void {
  set.delete(element)
  interactiveWithin(element, ownerOf).forEach(candidate => set.add(candidate))
}
