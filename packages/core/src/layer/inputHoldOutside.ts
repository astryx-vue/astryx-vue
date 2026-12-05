/**
 * @file inputHoldOutside.ts
 * @input 文档、它的按压暂挡此刻还挡不挡新的按压
 * @output createOutsidePress：按压暂挡里「从 `'outside'` 范围的浮层外面开始的那一下」的记录，
 *   它的手指、落点，以及它是不是已经关掉了浮层
 * @position `inputHoldPress.ts` 的外面按压部分（对应上游 Layer/inputHold 里 createPressHold 的
 *   outside 部分）
 */

import type { OutsideScope } from './inputHoldState'
import { liveLayers, outsideScopes } from './inputHoldState'

/** 从浮层外面开始、被挡着的那一下。 */
interface OutsidePressState {
  readonly scope: OutsideScope
  readonly id: number
  readonly x: number
  readonly y: number
  readonly pointers: Set<number>
  readonly touches: Set<number>
  isClosed: boolean
}

export interface OutsidePress {
  /** 最新挡着的浮层的 `'outside'` 范围，当带这条 composedPath 的按压从那个浮层外面开始时。 */
  scopeAt: (path: ReadonlyArray<EventTarget>) => OutsideScope | null
  /** 这一下从外面开始。 */
  begin: (scope: OutsideScope, event: PointerEvent) => void
  /** 外面那一下还有手指按着：新落下的手指（比如双指缩放的第二根）加入它。 */
  isDown: () => boolean
  /** 现在有没有外面那一下。 */
  isActive: () => boolean
  addPointer: (pointerId: number) => void
  addTouch: (identifier: number) => void
  /** 第一根手指移动了：开始平移就关掉浮层。 */
  move: (event: PointerEvent) => void
  /** 指针抬起或被取消：第一根手指的抬起关掉浮层（轻点、长按，或者浏览器接走的平移）。 */
  liftPointer: (pointerId: number) => void
  /** 触点结束了。 */
  dropTouch: (identifier: number) => void
  /** 最后一根手指离开后，这一下结束。 */
  endIfDone: () => void
}

export function createOutsidePress(doc: Document, holdsNewPress: () => boolean): OutsidePress {
  let outside: OutsidePressState | null = null

  /** 外面这一下关掉浮层，只关一次。 */
  const close = (): void => {
    if (outside != null && !outside.isClosed) {
      outside.isClosed = true
      outside.scope.onOutside()
    }
  }

  const endIfDone = (): void => {
    if (outside != null && outside.pointers.size === 0 && outside.touches.size === 0)
      outside = null
  }

  return {
    scopeAt(path) {
      if (!holdsNewPress())
        return null
      const layers = liveLayers(doc)
      for (let index = layers.length - 1; index >= 0; index -= 1) {
        const scope = outsideScopes.get(layers[index]!)
        if (scope != null)
          return scope.isInside(path) ? null : scope
      }
      return null
    },
    begin(scope, event) {
      outside = {
        scope,
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        pointers: new Set(),
        touches: new Set(),
        isClosed: false,
      }
    },
    isDown: () => outside != null && outside.pointers.size > 0,
    isActive: () => outside != null,
    addPointer(pointerId) {
      outside?.pointers.add(pointerId)
    },
    addTouch(identifier) {
      outside?.touches.add(identifier)
    },
    move(event) {
      if (outside?.id === event.pointerId && outside.scope.hasPanBegun(outside, event))
        close()
    },
    liftPointer(pointerId) {
      if (outside?.id === pointerId)
        close()
      outside?.pointers.delete(pointerId)
      endIfDone()
    },
    dropTouch(identifier) {
      outside?.touches.delete(identifier)
    },
    endIfDone,
  }
}
