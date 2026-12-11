/**
 * Popover 打开和开始关闭时要做的调用（上游 Popover/usePopoverSurfaceMotion.ts）。
 *
 * 打开那一刻判断：主指针是粗指针（手指）时，浮层从触发器长出；开始关闭时缩回去。
 * 细指针（鼠标）保留浮层自己的 CSS 进场，这里什么都不建。是不是触屏呈现从打开
 * 保持到开始关闭（layer/presentationHold.ts），中途换了指针也按打开时的走。
 *
 * 菜单要播同样的动效时还有两个 Popover 不用的选项：`holdUntilFirstFrame` 从打开起挡住
 * 轻点，直到长出的第一帧；`present` 的 `isTouch` 按这次打开自己的输入决定是不是触屏呈现。
 */
import type { PopoverSurfaceMotion } from './popoverSurfaceMotion.js'
import { onBeforeUnmount } from 'vue'
import { holdInput } from '../layer/inputHold.js'
import { createPresentationHold } from '../layer/presentationHold.js'
import { settledBox } from '../layer/settledBox.js'
import { isCoarsePointer } from '../utils/coarsePointer.js'
import { createPopoverSurfaceMotion, holdLayerOf } from './popoverSurfaceMotion.js'

function boxOf(rect: { left: number, top: number, width: number, height: number }): { left: number, top: number, width: number, height: number } {
  const { left, top, width, height } = rect
  return { left, top, width, height }
}

export interface PopoverSurfaceMotionCalls {
  /**
   * 浮层刚打开、还没画出来时调用。`isTouch` 给出时代替主指针决定是不是触屏呈现。
   */
  present: (layer: HTMLElement | null, source: HTMLElement | null, isTouch?: boolean) => void
  /** 浮层开始关闭、还显示着时调用。 */
  closeStart: () => void
}

export interface PopoverSurfaceMotionOptions {
  /** 从打开起挡住轻点，直到长出的第一帧，那时长出自己的保持接手。 */
  holdUntilFirstFrame?: boolean
}

/**
 * 主指针是粗指针时，从现在挡住输入到下一帧，长出在那一帧接上自己的保持。帧回调按
 * 请求的顺序跑，所以要在长出的 `enter` 之后调用。返回提前放开的函数。
 */
function holdUntilNextFrame(surface: HTMLElement): () => void {
  const view = surface.ownerDocument.defaultView
  if (!isCoarsePointer(view))
    return () => {}
  const nextFrame = new Promise<void>((resolve) => {
    if (typeof view?.requestAnimationFrame === 'function')
      view.requestAnimationFrame(() => resolve())
    else
      resolve()
  })
  // 和进场保持、长出的保持挂在同一层上，打开不会在顶层多加一层遮挡。进场在表面上播。
  return holdInput(holdLayerOf(surface), { until: nextFrame, scope: 'viewport', entrance: surface })
}

export function usePopoverSurfaceMotion({ holdUntilFirstFrame = false }: PopoverSurfaceMotionOptions = {}): PopoverSurfaceMotionCalls {
  let current: { element: HTMLElement, motion: PopoverSurfaceMotion } | null = null
  let endFirstFrameHold: (() => void) | null = null
  const touchHold = createPresentationHold<boolean>()

  const releaseFirstFrameHold = (): void => {
    endFirstFrameHold?.()
    endFirstFrameHold = null
  }

  const release = (): void => {
    current?.motion.dispose()
    current = null
  }

  const motionFor = (element: HTMLElement): PopoverSurfaceMotion => {
    if (current?.element === element)
      return current.motion
    release()
    current = { element, motion: createPopoverSurfaceMotion(element) }
    return current.motion
  }

  // 卸载时放掉合成器上的动画、还在屏幕上的退场副本和等第一帧的保持。
  onBeforeUnmount(() => {
    release()
    releaseFirstFrameHold()
  })

  return {
    present(layer, source, touch) {
      releaseFirstFrameHold()
      if (layer == null)
        return
      const isTouch = source != null && (touch ?? isCoarsePointer(layer.ownerDocument.defaultView))
      touchHold.take(isTouch)
      if (!isTouch || source == null) {
        // 鼠标呈现什么都不播，也不留合成层；之前的触屏动效一并放掉。
        release()
        return
      }
      // 按压会缩放触发器，长出从它不带这份变换的盒子开始。
      motionFor(layer).enter(() => ({ surface: boxOf(layer.getBoundingClientRect()), source: boxOf(settledBox(source)) }))
      if (holdUntilFirstFrame)
        endFirstFrameHold = holdUntilNextFrame(layer)
    },
    closeStart() {
      releaseFirstFrameHold()
      if (touchHold.current() === true)
        current?.motion.exit()
      touchHold.release()
    },
  }
}
