import { hasInteractiveAncestor } from '../useClickableContainer.js'
import { innermostInteractive, labelledControl } from './interactiveAncestor.js'
import { PRESS_GROUP_ITEM_ATTRIBUTE } from './pressGroupItem.js'
import { isPressHeld } from './pressHeld.js'

/**
 * 触屏按压模型里「这一下按的是谁」的判断：从手指落点往上找最里层的可按元素。
 *
 * 可按元素分两种：
 * - 普通可按元素（按钮、开关行……）：手指落在它里面任何地方，都是按它。
 * - 可按容器（列表行、TreeList 行、Token、可点卡片）：额外带 `data-astryx-press-container`。
 *   手指落在它里面的其他控件上（行尾的按钮、Token 的删除按钮、卡片里的输入框）时，
 *   这一下不会触发容器自己的动作，所以容器不亮。
 *   容器自己的动作元素（行里那个看不见的链接或按钮、Token 的主按钮）带 `data-astryx-press-action`，
 *   落在它上面就是按容器。
 */

/** 可按元素的标记。控制器用 `closest()` 找它。 */
export const PRESSABLE_ATTRIBUTE = 'data-astryx-pressable'

/** 可按容器的标记：里面别的控件被按下时，容器不亮。 */
export const PRESS_CONTAINER_ATTRIBUTE = 'data-astryx-press-container'

/** 可按容器自己的动作元素：按它就是按容器。 */
export const PRESS_ACTION_ATTRIBUTE = 'data-astryx-press-action'

/**
 * 容器标记取这个值时，原生控件（按钮、链接、输入框、下拉框、文本框，包括只读的输入框和包着容器的链接、按钮）
 * 也算别的控件：列表行的点击就是这么判的，按压跟着点击走。
 */
export const PRESS_CONTAINER_NATIVE = 'native'

/**
 * 行把点击转给的那个控件（Item 的 `interactiveRef`）。指针按它就是按这一行：
 * 控制器把按压画在外面的行上，控件自己不画。按键的按压留在控件上。
 */
export const PRESS_DELEGATE_ATTRIBUTE = 'data-astryx-press-delegate'

const NATIVE_CONTROLS = 'button, a, input, select, textarea'

export { PRESS_GROUP_ITEM_ATTRIBUTE }

/** 这个元素（或它外面）是不是由组来画 `pointerType` 这种指针的按压。 */
export function isTrackedByGroup(element: Element, pointerType: string): boolean {
  const marked = element.closest(`[${PRESS_GROUP_ITEM_ATTRIBUTE}]`)
  return marked != null && (marked.getAttribute(PRESS_GROUP_ITEM_ATTRIBUTE) ?? '').split(' ').includes(pointerType)
}

/** 不可用的元素怎么按都不画。 */
const DISABLED = ':disabled, [aria-disabled="true"]'

/**
 * 手指按在容器里的另一个控件上：那个控件接走这次按压，容器的动作不会执行。
 * 落在容器自己的动作元素里不算。
 */
export function landsOnNestedControl(target: Element, container: Element): boolean {
  const action = target.closest(`[${PRESS_ACTION_ATTRIBUTE}]`)
  if (action != null && container.contains(action))
    return false
  // 按在容器自己动作的 label 上，也是按容器的动作；label 里的链接、按钮除外，它们自己接走按压。
  const owner = innermostInteractive(target, container)
  const control = owner == null ? null : labelledControl(owner)
  if (control != null) {
    const ownAction = container.querySelector(`[${PRESS_ACTION_ATTRIBUTE}]`)
    if (ownAction?.contains(control) === true)
      return false
  }
  if (container.getAttribute(PRESS_CONTAINER_ATTRIBUTE) === PRESS_CONTAINER_NATIVE && target.closest(NATIVE_CONTROLS) != null)
    return true
  return hasInteractiveAncestor(target, container)
}

/** 能画按压的表面：不是不可用的，也没被主人按住（打开着的横滑行）。 */
function isLiveSurface(element: Element | null | undefined): element is HTMLElement {
  return element instanceof HTMLElement && !element.matches(DISABLED) && !isPressHeld(element)
}

/**
 * 手指下最里层的可按元素。里层优先：可按的行里有个按钮，按钮接走这次按压。
 * 不可用的元素也会接走，但什么都不画，所以按在禁用控件上不会把外面那一行点亮。
 * 可按容器里落在别的控件上时，同样什么都不画。
 * 落在行转给的控件上时（`followsDelegate`，指针的按压），画的是外面那一行；行不可用或被按住时都不画。
 */
export function pressSurfaceAt(target: EventTarget | null, followsDelegate = true): HTMLElement | null {
  if (!(target instanceof Element))
    return null
  const found = target.closest(`[${PRESSABLE_ATTRIBUTE}]`)
  // 主人按住按压的表面（打开着的横滑行）和不可用的一样不画。
  if (!isLiveSurface(found))
    return null
  if (followsDelegate && found.hasAttribute(PRESS_DELEGATE_ATTRIBUTE)) {
    const row = found.parentElement?.closest(`[${PRESSABLE_ATTRIBUTE}]`)
    if (row != null)
      return isLiveSurface(row) ? row : null
  }
  if (found.hasAttribute(PRESS_CONTAINER_ATTRIBUTE) && target !== found && landsOnNestedControl(target, found))
    return null
  return found
}
