import type { Ref } from 'vue'
import { hasInteractiveAncestor, hasTextSelection } from '../composables/useClickableContainer.js'

/**
 * 底部抽屉模式下，点击闭合字段框的任意位置（含内边距与边框）都打开抽屉。
 * 字段内部的交互控件（输入框、日历按钮、清除按钮）保留自身行为；抽屉已打开、禁用或忙碌时不触发。
 */
export function useTouchFieldBox(options: {
  boxRef: Ref<HTMLElement | null>
  isEnabled: () => boolean
  onOpen: () => void
}): { onClick: (event: MouseEvent) => void } {
  function onClick(event: MouseEvent): void {
    if (!options.isEnabled())
      return
    const box = options.boxRef.value
    const target = event.target
    if (box == null || !(target instanceof Element))
      return
    if (hasTextSelection(box))
      return
    if (target !== event.currentTarget && hasInteractiveAncestor(target, box))
      return
    options.onOpen()
  }

  return { onClick }
}
