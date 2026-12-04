import { afterEach, describe, expect, it, vi } from 'vitest'
import { __resetClickGuardForTest, isClickGuardArmed } from '../utils/clickGuard.js'
import { mountComposable } from './testing/mountComposable.js'
import { useLongPress } from './useLongPress.js'

type TouchType = 'touchstart' | 'touchend' | 'touchcancel'

/** 一个触摸事件：`down` 是还按着的手指，`changed` 是这次起手或抬起的手指。 */
function touch(type: TouchType, down: number[], changed: number[], cancelable = type !== 'touchcancel'): TouchEvent {
  const event = new Event(type, { bubbles: true, cancelable })
  const point = (identifier: number) => ({ identifier, clientX: 5, clientY: 5 })
  Object.defineProperty(event, 'touches', { value: down.map(point) })
  Object.defineProperty(event, 'changedTouches', { value: changed.map(point) })
  Object.defineProperty(event, 'view', { value: window })
  return event as TouchEvent
}

/** 再按一次、按满、抬起：这次的抬起被取消。 */
function firedLiftIsCancelled(handlers: ReturnType<typeof useLongPress>['handlers'], id: number): boolean {
  handlers.onTouchStart(touch('touchstart', [id], [id]))
  vi.advanceTimersByTime(100)
  const lift = touch('touchend', [], [id])
  handlers.onTouchEnd(lift)
  return lift.defaultPrevented
}

function mountPress(isDisabled: () => boolean = () => false) {
  const onLongPress = vi.fn()
  const { result } = mountComposable(() => useLongPress({ delayMs: 100, isDisabled, onLongPress }))
  return { handlers: result.handlers, onLongPress, result }
}

describe('useLongPress：触发了的触摸按压取消自己的抬起', () => {
  afterEach(() => {
    __resetClickGuardForTest()
    vi.useRealTimers()
  })

  it('触发之后，那根手指的 touchend 被取消，并布下点击守卫', () => {
    vi.useFakeTimers()
    const { handlers, onLongPress } = mountPress()
    handlers.onTouchStart(touch('touchstart', [3], [3]))
    vi.advanceTimersByTime(100)
    expect(onLongPress).toHaveBeenCalledTimes(1)
    const lift = touch('touchend', [], [3])
    handlers.onTouchEnd(lift)
    expect(lift.defaultPrevented).toBe(true)
    expect(isClickGuardArmed(document)).toBe(true)
  })

  it('没到时间就抬起是轻点：抬起照常，不布守卫', () => {
    vi.useFakeTimers()
    const { handlers, onLongPress } = mountPress()
    handlers.onTouchStart(touch('touchstart', [3], [3]))
    vi.advanceTimersByTime(50)
    const lift = touch('touchend', [], [3])
    handlers.onTouchEnd(lift)
    expect(onLongPress).not.toHaveBeenCalled()
    expect(lift.defaultPrevented).toBe(false)
    expect(isClickGuardArmed(document)).toBe(false)
    expect(firedLiftIsCancelled(handlers, 4)).toBe(true)
  })

  it('只用掉触发那根手指的抬起：别的手指抬起不碰，认领留给自己那根', () => {
    vi.useFakeTimers()
    const { handlers } = mountPress()
    handlers.onTouchStart(touch('touchstart', [3], [3]))
    vi.advanceTimersByTime(100)
    handlers.onTouchStart(touch('touchstart', [3, 4], [4]))
    const other = touch('touchend', [3], [4])
    handlers.onTouchEnd(other)
    expect(other.defaultPrevented).toBe(false)
    const own = touch('touchend', [], [3])
    handlers.onTouchEnd(own)
    expect(own.defaultPrevented).toBe(true)
    // 认领只用一次。
    const again = touch('touchend', [], [3])
    handlers.onTouchEnd(again)
    expect(again.defaultPrevented).toBe(false)
  })

  it('新手指沿用了被认领那根的标识，就是另一根手指，认领作废', () => {
    vi.useFakeTimers()
    const { handlers } = mountPress()
    handlers.onTouchStart(touch('touchstart', [3], [3]))
    vi.advanceTimersByTime(100)
    // 抬起没被听到（目标离开了页面），同一个标识又按了下来。
    handlers.onTouchStart(touch('touchstart', [3, 5], [3]))
    const lift = touch('touchend', [5], [3])
    handlers.onTouchEnd(lift)
    expect(lift.defaultPrevented).toBe(false)
    handlers.onTouchEnd(touch('touchend', [], [5]))
    expect(firedLiftIsCancelled(handlers, 8)).toBe(true)
  })

  it('被拒的起手不替先前的按压留着认领；调 start 起的按压不管抬手', () => {
    vi.useFakeTimers()
    let disabled = false
    const { handlers, result } = mountPress(() => disabled)
    handlers.onTouchStart(touch('touchstart', [3], [3]))
    vi.advanceTimersByTime(100)
    disabled = true
    handlers.onTouchStart(touch('touchstart', [3, 6], [6]))
    const lift = touch('touchend', [6], [3])
    handlers.onTouchEnd(lift)
    expect(lift.defaultPrevented).toBe(false)

    disabled = false
    result.start({ x: 1, y: 1 })
    vi.advanceTimersByTime(100)
    const handLift = touch('touchend', [], [1])
    handlers.onTouchEnd(handLift)
    expect(handLift.defaultPrevented).toBe(false)
    expect(isClickGuardArmed(document)).toBe(false)
    expect(firedLiftIsCancelled(handlers, 9)).toBe(true)
  })

  it('touchcancel 用掉认领但没有可取消的默认行为，不布守卫', () => {
    vi.useFakeTimers()
    const { handlers } = mountPress()
    handlers.onTouchStart(touch('touchstart', [3], [3]))
    vi.advanceTimersByTime(100)
    handlers.onTouchCancel(touch('touchcancel', [], [3]))
    expect(isClickGuardArmed(document)).toBe(false)
    const late = touch('touchend', [], [3])
    handlers.onTouchEnd(late)
    expect(late.defaultPrevented).toBe(false)
    expect(firedLiftIsCancelled(handlers, 10)).toBe(true)
  })
})
