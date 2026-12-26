import { onScopeDispose } from 'vue'
import { subscribeInput } from '../utils/inputStream.js'

export interface TypeaheadPressOptions {
  /** 真正打开列表的动作（会在指针抬起后的下一帧调用）。 */
  show: () => void
  /** 是否仍允许在帧回调里打开（未禁用、未切到 dialog 角色等）。 */
  canShow: () => boolean
}

export interface TypeaheadPress {
  /** 在输入框 `pointerdown` 时记录按压前焦点状态并监听释放/取消。 */
  onPointerDown: (event: PointerEvent) => void
  /** 本次按压开始前输入框是否已处于聚焦状态。 */
  wasAlreadyFocused: () => boolean
  /** 若当前处于按压中，挂起本次打开等释放后的下一帧再执行；否则立即执行。返回 true 表示已挂起。 */
  deferShow: () => boolean
  /** 取消当前挂起的打开（如关闭列表或被取消按压）。 */
  cancelPending: () => void
}

/**
 * 跟踪输入框上的按压手势：
 * - 在 `pointerdown` 时记录按压前输入框是否已聚焦（避免依赖 focus 与 click 之间的微任务时序）；
 * - 若列表在按压期间被请求打开，则等到同 `pointerId` 的 `pointerup` 后的下一帧再真正打开，
 *   防止 `useDismiss` 把同一次按压误判为外部点击；`pointercancel` 则取消打开。
 */
export function useTypeaheadPress(options: TypeaheadPressOptions): TypeaheadPress {
  let alreadyFocused = false
  let press: { isShowPending: boolean, unsubscribe: () => void } | null = null
  let showFrame: number | null = null

  function clearShowFrame(): void {
    if (showFrame != null) {
      cancelAnimationFrame(showFrame)
      showFrame = null
    }
  }

  function cancelPending(): void {
    if (press)
      press.isShowPending = false
    clearShowFrame()
  }

  function onPointerDown(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null
    alreadyFocused = target != null && target.ownerDocument.activeElement === target
    press?.unsubscribe()
    const view = target?.ownerDocument.defaultView ?? window
    const { pointerId } = event

    const currentPress = {
      isShowPending: false,
      unsubscribe: () => {},
    }

    const end = (isReleased: boolean): void => {
      if (press !== currentPress)
        return
      press.unsubscribe()
      press = null
      if (!currentPress.isShowPending || !isReleased)
        return
      clearShowFrame()
      showFrame = requestAnimationFrame(() => {
        showFrame = null
        if (options.canShow())
          options.show()
      })
    }

    const stopRelease = subscribeInput(view, 'pointerup', (released) => {
      if (released.pointerId === pointerId)
        end(true)
    })
    const stopCancel = subscribeInput(view, 'pointercancel', (cancelled) => {
      if (cancelled.pointerId === pointerId)
        end(false)
    })
    currentPress.unsubscribe = () => {
      stopRelease()
      stopCancel()
    }
    press = currentPress
  }

  function deferShow(): boolean {
    if (press == null)
      return false
    press.isShowPending = true
    return true
  }

  onScopeDispose(() => {
    press?.unsubscribe()
    press = null
    clearShowFrame()
  })

  return {
    onPointerDown,
    wasAlreadyFocused: () => alreadyFocused,
    deferShow,
    cancelPending,
  }
}
