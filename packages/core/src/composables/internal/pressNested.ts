import { landsOnNestedControl, PRESS_CONTAINER_ATTRIBUTE, PRESS_DELEGATE_ATTRIBUTE } from './pressSurface.js'

/**
 * 鼠标和笔按在可按容器里的别的控件上时，容器不画 `:active`。
 *
 * 浏览器把 `:active` 给被按元素的每一层祖先，所以按可点卡片、列表行、TreeList 行、Token 里的按钮时，
 * 外面的容器也会跟着亮，可这一下并不执行容器的动作。按下时这里在这些容器上写
 * `data-astryx-nested-press`，容器的 `:active` 样式带着 `:not([data-astryx-nested-press])`，
 * 于是容器只剩静止时的样子（悬停色照旧），被按的控件照常画自己的按压。抬手或取消时摘掉。
 *
 * 行把点击转给的控件（`data-astryx-press-delegate`）反过来：按它就是按这一行，
 * 行画按压，控件自己的 `:active` 让开。这条对任何指针都成立：主指针精细的触屏上，手指也会匹配 `:active`。
 *
 * 手指的按压由控制器画（pressSurface.ts 的同一条判断），这里只管样式里的 `:active`。
 */

export const NESTED_PRESS_ATTRIBUTE = 'data-astryx-nested-press'

const marked = new Set<Element>()

function isElementNode(target: EventTarget | null): target is Element {
  return target != null && (target as Node).nodeType === 1
}

function mark(element: Element): void {
  element.setAttribute(NESTED_PRESS_ATTRIBUTE, '')
  marked.add(element)
}

/** 摘掉所有标记。上一次没等到抬手的标记，也在下一次按下时摘掉。 */
export function clearNestedPresses(): void {
  for (const element of marked)
    element.removeAttribute(NESTED_PRESS_ATTRIBUTE)
  marked.clear()
}

/** 一次指针按下：标出这一下不该画 `:active` 的容器和转给行的控件，直到抬手。 */
export function markNestedPresses(target: EventTarget | null, pointerType: string): void {
  clearNestedPresses()
  if (!isElementNode(target))
    return
  const delegate = target.closest(`[${PRESS_DELEGATE_ATTRIBUTE}]`)
  if (delegate != null)
    mark(delegate)
  if (pointerType === 'touch')
    return
  const selector = `[${PRESS_CONTAINER_ATTRIBUTE}]`
  for (let container = target.closest(selector); container != null; container = container.parentElement?.closest(selector) ?? null) {
    if (container !== target && landsOnNestedControl(target, container))
      mark(container)
  }
}
