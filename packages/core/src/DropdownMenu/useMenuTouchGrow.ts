/**
 * @file useMenuTouchGrow.ts
 * @input 菜单的定位浮层、触发器、是不是 UIMenu 的手指模型、浮层是否显示着
 * @output useMenuTouchGrow：手指或笔打开的锚定菜单从触发器长出、关闭时缩回触发器
 * @position DropdownMenu（MoreMenu 包着它，同样有）。动效本身是 Popover 的表面动效
 *   （Popover/usePopoverSurfaceMotion.ts），路径和时长与 Popover 的触屏长出一致
 *   （上游 DropdownMenu.tsx 的 usePopoverSurfaceMotion 接入）。
 *
 * 是不是「手指打开」按这次打开自己的输入定，不看主指针：触发器上的按压是手指或笔，
 * 或者轻点抬起后到达的 click 属于一次手指或笔的按压。鼠标、键盘、代码打开，以及
 * `presentation="popover"`，保留浮层自己的 CSS 进场。减少动态效果时动效引擎决定：
 * 粗指针下在原位淡入，细指针下直接出现。
 */
import type { Ref } from 'vue'
import type { MenuPressPointerType } from '../composables/internal/menuPressGesture.js'
import { shallowRef, watch } from 'vue'
import { currentGesture } from '../composables/internal/gestureCounter.js'
import { normalizePointerType } from '../composables/internal/menuPressDom.js'
import { usePopoverSurfaceMotion } from '../Popover/usePopoverSurfaceMotion.js'

export interface MenuTouchGrowOptions {
  /** 菜单的定位浮层：长出和缩回播在它上面。 */
  layer: Readonly<Ref<HTMLElement | null>>
  /** 菜单从它长出、缩回到它。 */
  source: () => HTMLElement | null
  /** 锚定浮层是否显示着。 */
  isShown: Readonly<Ref<boolean>>
  /** 手指按 UIMenu 的方式挑行（没写 `presentation="popover"`）时才长出。 */
  isUikit: () => boolean
}

export interface MenuTouchGrow {
  /** 这次关闭缩回到触发器：浮层自己的 CSS 退场不播，元素立即藏起。 */
  isShrinking: Readonly<Ref<boolean>>
  /** 触发器上的 pointerdown：记下这次手势的指针类型，供随后的 click 判断。 */
  onTriggerPointerDown: (event: PointerEvent) => void
  /**
   * 记下这次打开是谁发起的。`pointerType` 是按压直接打开时的指针类型；不给时按
   * 同一次手势里触发器收到的按压判断（轻点抬起后的 click）。键盘打开传 `'keyboard'`。
   */
  markOpen: (modality: 'keyboard' | 'pointer', pointerType?: MenuPressPointerType) => void
}

export function useMenuTouchGrow(options: MenuTouchGrowOptions): MenuTouchGrow {
  // 打开起到长出的第一帧都挡住轻点，之后长出自己的保持接手。
  const surfaceMotion = usePopoverSurfaceMotion({ holdUntilFirstFrame: true })
  const isShrinking = shallowRef(false)
  let triggerPress: { gesture: number, pointerType: MenuPressPointerType } | null = null
  // 手指或笔打开菜单的那次手势；浮层在别的手势里显示（比如之后由代码打开）走自己的进场。
  let touchOpenGesture: number | null = null
  // 这次显示是不是触屏呈现，从打开保持到开始关闭。
  let isTouchShown = false

  function clickPointerType(): MenuPressPointerType | null {
    return triggerPress != null && triggerPress.gesture === currentGesture() ? triggerPress.pointerType : null
  }

  // 打开：等这一轮渲染把浮层显示出来、画出来之前开始；关闭：浮层还显示着时同步开始。
  watch(options.isShown, (shown) => {
    if (shown) {
      isShrinking.value = false
      return
    }
    touchOpenGesture = null
    isShrinking.value = isTouchShown
    isTouchShown = false
    surfaceMotion.closeStart()
  }, { flush: 'sync' })
  watch(options.isShown, (shown) => {
    if (!shown)
      return
    const isTouch = options.isUikit() && touchOpenGesture != null && touchOpenGesture === currentGesture()
    touchOpenGesture = null
    isTouchShown = isTouch && options.layer.value != null && options.source() != null
    surfaceMotion.present(options.layer.value, options.source(), isTouch)
  }, { flush: 'post' })

  return {
    isShrinking,
    onTriggerPointerDown(event) {
      const pointerType = normalizePointerType(event.pointerType)
      triggerPress = pointerType == null ? null : { gesture: currentGesture(), pointerType }
    },
    markOpen(modality, pointerType) {
      const type = modality === 'keyboard' ? null : (pointerType ?? clickPointerType())
      touchOpenGesture = type != null && type !== 'mouse' ? currentGesture() : null
    },
  }
}
