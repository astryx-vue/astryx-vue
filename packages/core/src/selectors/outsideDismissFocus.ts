import { afterGestureClick } from '../composables/internal/gestureCounter.js'
import { focusElement } from '../layer/focus.js'
import { containsAlongFlatTree, deepActiveElement } from '../utils/flatTree.js'

export interface OutsideDismissFocusOptions {
  trigger: () => HTMLElement | null
  list: () => HTMLElement | null
  /** 列表又打开了：等着的那次检查不再动焦点。 */
  isOpen: () => boolean
  /** 调用方自己渲染的触发器：每次点外面关掉都把焦点送回它。 */
  isFocusReturnAlways?: () => boolean
}

/**
 * 点外面关掉之后焦点是不是已经去了用户选的另一个地方。
 * 另一个在 Tab 顺序里的控件算；body、列表里面、触发器自己不算；
 * 不在 Tab 顺序里、却包着列表或触发器的容器（例如 `tabindex="-1"` 的对话框内容区）也不算，
 * 那是按压顺手把焦点交给了外层容器，不是用户想去的地方。
 */
function focusLandedElsewhere(trigger: HTMLElement | null, list: HTMLElement | null): boolean {
  const doc = trigger?.ownerDocument ?? document
  const active = deepActiveElement(doc)
  if (!(active instanceof HTMLElement) || active === doc.body || active === trigger)
    return false
  if (list != null && containsAlongFlatTree(list, active))
    return false
  if (active.tabIndex >= 0)
    return true
  const isAround = (list != null && containsAlongFlatTree(active, list))
    || (trigger != null && containsAlongFlatTree(active, trigger))
  return !isAround
}

/**
 * 选择器列表被外面的一下按压关掉后，把焦点还给触发器，除非按压把焦点交给了另一个控件。
 *
 * 关闭在鼠标按下、手指抬起的那一刻就发生了，浏览器随后的 mousedown 才把焦点移到按到的元素上。
 * 所以关的时候先查一次（焦点还在列表里时送回触发器），等这次按压的 click 跑完再查一次，
 * 按到外层容器或空白处时焦点照样回到触发器。
 */
export function createOutsideDismissFocus(options: OutsideDismissFocusOptions): { onOutsideDismiss: () => void } {
  let cancelLateCheck = (): void => {}

  function returnFocusUnlessElsewhere(): void {
    const trigger = options.trigger()
    if (trigger == null)
      return
    if (options.isFocusReturnAlways?.() !== true && focusLandedElsewhere(trigger, options.list()))
      return
    focusElement(trigger)
  }

  function onOutsideDismiss(): void {
    cancelLateCheck()
    returnFocusUnlessElsewhere()
    cancelLateCheck = afterGestureClick(() => {
      if (!options.isOpen())
        returnFocusUnlessElsewhere()
    })
  }

  return { onOutsideDismiss }
}
