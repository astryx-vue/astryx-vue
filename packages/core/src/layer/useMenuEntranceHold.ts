/**
 * @file useMenuEntranceHold.ts
 * @input 菜单浮层元素、浮层是否显示着、触屏呈现下的外面暂挡（触发器、关闭菜单）
 * @output useMenuEntranceHold：手机和平板上，菜单进场期间手指的点按和拖动被忽略；触屏呈现下
 *   菜单进场之后，手指或笔在菜单外面的一下关掉菜单，下面响应 click 的控件收不到它
 * @position DropdownMenu 和 MoreMenu 锚定浮层的输入暂挡（对应上游 DropdownMenu 的
 *   holdEntrance 和 holdOutside，上游 MoreMenu 包着 DropdownMenu 所以同样有），建在
 *   `holdEntranceInput.ts` 和 `inputHold.ts` 的 `'outside'` 范围上
 */

import type { Ref } from 'vue'
import { nextTick, onBeforeUnmount, watch } from 'vue'
import { UIKIT_PAN } from '../motion/uikit/gestures.js'
import { noteOutsideDismissal } from './dismissStack.js'
import { holdEntranceInput } from './holdEntranceInput.js'
import { holdInput } from './inputHold.js'

/** 触屏呈现下菜单外面的那一下怎么处理。 */
export interface MenuOutsideHold {
  /** 这次打开是不是触屏呈现（`presentation` 没写死 `'popover'`）。 */
  isEnabled: () => boolean
  /** 打开菜单的触发器：按在它上面的仍归它，由它自己开关。 */
  owner: () => Element | null
  /** 菜单浮层之外还算菜单的元素，比如传送到别处的子菜单。 */
  contains?: (target: EventTarget) => boolean
  /** 关掉菜单。 */
  onOutside: () => void
}

/** 在 `start` 落下的按压到 `point` 时是不是已经开始平移：UIPanGestureRecognizer 的门槛。 */
export function hasPanBegun(
  start: { readonly x: number, readonly y: number },
  point: { readonly clientX: number, readonly clientY: number },
): boolean {
  return Math.max(Math.abs(point.clientX - start.x), Math.abs(point.clientY - start.y)) >= UIKIT_PAN.hysteresis.value
}

/**
 * 浮层一显示就开始暂挡，直到它的 CSS 进场播完，和 UIMenu 一样：这期间落下的手指
 * 关不掉菜单、滚不动页面、也挪不走焦点。键盘和辅助技术照常。只在主指针是粗略
 * 指针时挡；打开菜单的那根手指照样能选中一行（按压模型的命中测试看穿挡板）。
 *
 * 给了 `outside` 并且是触屏呈现时，浮层显示着期间还挡住从菜单、触发器、挡板和装着菜单的
 * closed shadow root 外面开始的手指或笔的按压：它开始平移或抬起时关掉菜单，页面上响应 click
 * 的控件收不到这一下；平移照样滚动页面、双指照样缩放，在触摸本身上起作用的原生控件照样能用。
 * 进场期间进场暂挡优先，这一下什么都不关。
 */
export function useMenuEntranceHold(
  layer: Readonly<Ref<HTMLElement | null>>,
  isShown: Readonly<Ref<boolean>>,
  outside?: MenuOutsideHold,
): void {
  let release: (() => void) | null = null
  let releaseOutside: (() => void) | null = null
  let isUnmounted = false
  const stop = (): void => {
    release?.()
    release = null
    releaseOutside?.()
    releaseOutside = null
  }

  function holdOutside(element: HTMLElement): (() => void) | null {
    if (outside == null || !outside.isEnabled())
      return null
    return holdInput(element, {
      scope: 'outside',
      owner: outside.owner(),
      contains: outside.contains,
      hasPanBegun,
      onOutside: () => {
        noteOutsideDismissal()
        outside.onOutside()
      },
    })
  }

  watch([isShown, layer], ([shown, element], [wasShown, previous]) => {
    if (!shown) {
      stop()
      return
    }
    if (element == null || (wasShown && element === previous))
      return
    stop()
    // 浮层的显示（v-show）可能在这一轮更新里才生效：等它显示出来，进场动画才列得出来。
    void nextTick(() => {
      if (isUnmounted || release != null || releaseOutside != null || !isShown.value || layer.value !== element)
        return
      release = holdEntranceInput(element)
      releaseOutside = holdOutside(element)
    })
  }, { flush: 'post' })

  onBeforeUnmount(() => {
    isUnmounted = true
    stop()
  })
}
