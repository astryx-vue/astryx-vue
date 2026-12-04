/**
 * 悬停要等指针真的在触发器上动过才算（上游 useTooltip 的 `isArrivalUnmovedRef`）。
 *
 * 触发器在一只不动的鼠标下面出现或挪过来时（排版变了、页面滚了），浏览器同样会发
 * `mouseenter`。那不是人指过来的，所以从鼠标或笔「到达」触发器起，等它在触发器上第一次
 * 移动才开始悬停计时。真的移进来的指针在同一帧里也会在触发器上移动，正常悬停照样在
 * `delay` 后打开。Firefox 在 `mouseenter` 之前发 `pointermove`，所以紧随其后的
 * `mousemove` 也算。滚动之后 WebKit 还会在鼠标原地补发一次移动，那不算（isMouseMove）。
 * 到达之后、第一次移动之前的按压也结束这次到达。
 */
import { holdMouseMoves, isMouseMove } from '../utils/inputStream.js'

export interface HoverArrival {
  /** 鼠标或笔到达触发器。 */
  onEnter: () => void
  /** 触发器上的 `pointermove` 和 `mousemove`。 */
  onMove: (event: MouseEvent) => void
  /** 离开或按下：这次到达作废。 */
  reset: () => void
  /** 挂到触发器上：让触发器所在窗口的输入流记住鼠标位置，返回放开的函数。 */
  attach: (element: HTMLElement) => () => void
}

export function createHoverArrival(options: {
  isTouchPointer: () => boolean
  onHover: () => void
}): HoverArrival {
  let isUnmoved = false
  const arrival: HoverArrival = {
    onEnter() {
      isUnmoved = !options.isTouchPointer()
    },
    onMove(event) {
      if (!isUnmoved || (event as Partial<PointerEvent>).pointerType === 'touch' || !isMouseMove(event))
        return
      isUnmoved = false
      options.onHover()
    },
    reset() {
      isUnmoved = false
    },
    attach(element) {
      const onMove = (event: Event): void => arrival.onMove(event as MouseEvent)
      element.addEventListener('pointermove', onMove)
      element.addEventListener('mousemove', onMove)
      const release = holdMouseMoves(element.ownerDocument.defaultView)
      return () => {
        element.removeEventListener('pointermove', onMove)
        element.removeEventListener('mousemove', onMove)
        release()
      }
    },
  }
  return arrival
}
