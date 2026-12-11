import { UIKIT_GESTURES } from '../motion/uikit/gestures'
import { PASSIVE } from './scrollSettle.js'

/**
 * 面板里的一次拖动在横竖任一方向走到这么远时定归属。UIKit 在底部面板里，面板的拖动和日历的拖动都在
 * 平移手势的起步距离上开始（motion/MEASUREMENTS.md M-DP01）：横向那时已走到它就归日历，否则归面板。
 */
export const PAGER_DECISION_TRAVEL = UIKIT_GESTURES.pan.hysteresis.value

/**
 * 让手指下的月历（MonthPager）和外面的底部面板按 UIKit 的规则分一次拖动。
 *
 * 月历用脚本翻页，`touch-action` 管不住面板的脚本监听，所以在月历元素自己身上拦 `touchmove`：
 * 没走到 {@link PAGER_DECISION_TRAVEL} 之前一律不往上传（面板 8px 就会起拖，不拦就抢在定归属之前），
 * 走到之后横向够远就整段留给月历，否则从这一下起放给面板。中途加减手指不改归属。`touchstart`、`touchend` 照常往上传，
 * 面板靠它们清理自己的状态。监听都是被动的，不调 `preventDefault`。
 */
export function attachPagerTouchSplit(element: HTMLElement): () => void {
  let claimed: boolean | null = null
  /** 拿来定归属的那根手指；一次手势从第一根手指落下算起，到最后一根抬起为止。 */
  let tracked: number | null = null
  let originX = 0
  let originY = 0

  const track = (touch: Touch): void => {
    tracked = touch.identifier
    originX = touch.clientX
    originY = touch.clientY
  }

  const onStart = (event: TouchEvent): void => {
    // 后落下的手指属于同一次手势，不重新定归属，否则归日历的拖动会半路放给面板。
    // 量着的手指已不在屏幕上（漏掉了它的抬起），就当新的一次手势。
    if ([...event.touches].some(each => each.identifier === tracked))
      return
    const touch = event.touches[0]
    if (touch == null)
      return
    track(touch)
    claimed = null
  }

  const onMove = (event: TouchEvent): void => {
    const touch = [...event.touches].find(each => each.identifier === tracked)
    if (touch == null)
      return
    if (claimed == null) {
      const dx = Math.abs(touch.clientX - originX)
      const dy = Math.abs(touch.clientY - originY)
      if (Math.max(dx, dy) >= PAGER_DECISION_TRAVEL)
        claimed = dx >= PAGER_DECISION_TRAVEL
    }
    if (claimed !== false)
      event.stopPropagation()
  }

  const onEnd = (event: TouchEvent): void => {
    const rest = event.touches[0]
    if (rest == null) {
      tracked = null
      claimed = null
      return
    }
    // 拿来定归属的手指抬起了，别的还按着：归属照旧，换一根接着量（还没定时从它现在的位置量起）。
    if (![...event.touches].some(each => each.identifier === tracked))
      track(rest)
  }

  element.addEventListener('touchstart', onStart, PASSIVE)
  element.addEventListener('touchmove', onMove, PASSIVE)
  element.addEventListener('touchend', onEnd, PASSIVE)
  element.addEventListener('touchcancel', onEnd, PASSIVE)
  return () => {
    element.removeEventListener('touchstart', onStart, PASSIVE)
    element.removeEventListener('touchmove', onMove, PASSIVE)
    element.removeEventListener('touchend', onEnd, PASSIVE)
    element.removeEventListener('touchcancel', onEnd, PASSIVE)
  }
}
