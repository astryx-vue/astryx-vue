import type { Ref } from 'vue'
import { onScopeDispose, shallowRef } from 'vue'

/** 和 Tooltip 默认的悬停延迟一致。 */
const HOVER_DELAY = 200

export interface ClampTooltip {
  /** 提示是否已挂载。挂上后一直留着，之后的悬停、聚焦由 Tooltip 自己处理。 */
  isMounted: Readonly<Ref<boolean>>
  onPointermove: (event: PointerEvent) => void
  onPointerleave: () => void
  onPointerdown: (event: PointerEvent) => void
  onFocusin: (event: FocusEvent) => void
}

function matchesFocusVisible(element: Element): boolean {
  try {
    return element.matches(':focus-visible')
  }
  catch {
    return false
  }
}

/**
 * 被截断的 LineClamp 不随内容一起挂提示，等第一次交互才挂，一页截断内容加载时不挂任何提示层。
 * 挂上时就是打开的：鼠标停够悬停延迟才挂，轻点和键盘聚焦立刻挂。
 * 鼠标在延迟内离开或按下就不挂，和挂好的提示一样。
 * 悬停从鼠标或笔在元素上的第一次移动算起：元素出现在、或移到一个没动的指针下面时浏览器也会发
 * `pointerenter`，那不算悬停。鼠标按下后到指针离开之前，之后的移动也不再算悬停。
 */
export function useClampTooltip(isEnabled: () => boolean): ClampTooltip {
  const isMounted = shallowRef(false)
  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  let isHoverEnded = false

  function cancelHover(): void {
    clearTimeout(hoverTimer)
    hoverTimer = undefined
  }

  function mount(): void {
    cancelHover()
    if (isEnabled())
      isMounted.value = true
  }

  onScopeDispose(cancelHover)

  return {
    isMounted,
    onPointermove(event) {
      if (isMounted.value || isHoverEnded || hoverTimer !== undefined || event.pointerType === 'touch' || !isEnabled())
        return
      hoverTimer = setTimeout(mount, HOVER_DELAY)
    },
    onPointerleave() {
      isHoverEnded = false
      cancelHover()
    },
    onPointerdown(event) {
      if (isMounted.value)
        return
      if (event.pointerType === 'touch') {
        mount()
        return
      }
      isHoverEnded = true
      cancelHover()
    },
    onFocusin(event) {
      const target = event.target
      if (isMounted.value || !(target instanceof Element) || !matchesFocusVisible(target))
        return
      mount()
    },
  }
}
