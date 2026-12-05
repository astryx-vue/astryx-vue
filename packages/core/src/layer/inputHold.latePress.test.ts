/**
 * @file inputHold.latePress.test.ts
 * @output 迟到的按压：暂挡期间落下、暂挡结束后才派发的手指按压照样被挡；按时的放开只等
 *   几帧，长任务里的放开等 LATE_PRESS_MS；一下按压的两个起点只判一次；暂挡之后落下的照常
 * @position packages/core/src/layer/inputHoldPress.ts 的单元测试
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { holdInput } from './inputHold'
import { LATE_PRESS_MS } from './inputHoldPress'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

/** 给事件盖上引擎派发输入时的时间戳（页面时钟）。 */
function stamp<E extends Event>(event: E, time: number): E {
  Object.defineProperty(event, 'timeStamp', { value: time })
  return event
}

function pointer(target: Element, type: string, pointerId: number, time: number): void {
  target.dispatchEvent(stamp(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', pointerId }), time))
}

function touch(target: Element, type: string, identifier: number, down: number, time: number): Event {
  const event = stamp(new Event(type, { bubbles: true, cancelable: true }), time)
  const list = [{ identifier, target }]
  Object.defineProperty(event, 'changedTouches', { value: list })
  Object.defineProperty(event, 'touches', { value: down > 0 ? list : [] })
  target.dispatchEvent(event)
  return event
}

/** 页面时钟停在 `time`，直到用例去拨它。 */
function clockAt(time: number): { time: number } {
  const clock = { time }
  vi.spyOn(window.performance, 'now').mockImplementation(() => clock.time)
  return clock
}

/** 页面的帧：`draw` 在给的每个时刻跑一遍等着的回调。 */
function framesOn(clock: { time: number }): { draw: (...times: number[]) => void } {
  const waiting = new Map<number, FrameRequestCallback>()
  let next = 1
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    waiting.set(next, callback)
    return next++
  })
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    waiting.delete(id)
  })
  return {
    draw(...times) {
      for (const time of times) {
        clock.time = time
        const callbacks = [...waiting.values()]
        waiting.clear()
        for (const callback of callbacks)
          callback(time)
      }
    },
  }
}

const at60Hz = (from: number, count: number): number[] => Array.from({ length: count }, (_, index) => from + (index * 1000) / 60)

function setUp(): { release: () => void, button: HTMLButtonElement, reached: string[] } {
  const layer = document.createElement('div')
  const button = document.createElement('button')
  document.body.append(button, layer)
  const reached: string[] = []
  for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'])
    button.addEventListener(type, event => reached.push(event.type))
  const release = holdInput(layer, { until: new Promise(() => {}), scope: 'viewport' })
  return { release, button, reached }
}

function click(button: Element, time: number): void {
  button.dispatchEvent(stamp(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }), time))
}

describe('a press that lands during an input hold and arrives late', () => {
  it('is held to its end after a release in a long task', () => {
    const clock = clockAt(1000)
    const frames = framesOn(clock)
    const { release, button, reached } = setUp()
    frames.draw(...at60Hz(1000, 4))
    // 长任务：100ms 没画帧，然后放开。
    clock.time = 1150
    release()
    // 引擎在任务之后才派发这一下。
    clock.time = 1160
    pointer(button, 'pointerdown', 1, 1080)
    touch(button, 'touchstart', 0, 1, 1080)
    pointer(button, 'pointerup', 1, 1160)
    const end = touch(button, 'touchend', 0, 0, 1160)
    click(button, 1165)

    expect(end.defaultPrevented).toBe(true)
    expect(reached).toEqual([])
  })

  it('is held when it reaches the page just after a release in time, within the hold\'s frames', () => {
    const clock = clockAt(1000)
    const frames = framesOn(clock)
    const { release, button, reached } = setUp()
    frames.draw(...at60Hz(1000, 4))
    clock.time = 1060
    release()
    clock.time = 1070
    pointer(button, 'pointerdown', 1, 1055)
    pointer(button, 'pointerup', 1, 1070)
    click(button, 1072)

    expect(reached).toEqual([])
  })

  it('judges a press once: a touchstart after the wait follows its held pointerdown', () => {
    const clock = clockAt(1000)
    const frames = framesOn(clock)
    const { release, button, reached } = setUp()
    frames.draw(...at60Hz(1000, 4))
    clock.time = 1060
    release()
    clock.time = 1070
    pointer(button, 'pointerdown', 1, 1055)
    clock.time = 1060 + LATE_PRESS_MS + 100
    touch(button, 'touchstart', 0, 1, 1055)

    expect(reached).toEqual([])
  })

  it('lets a press that went down after the release through, and one past the late window', () => {
    const clock = clockAt(1000)
    const frames = framesOn(clock)
    const { release, button, reached } = setUp()
    frames.draw(...at60Hz(1000, 4))
    clock.time = 1060
    release()
    clock.time = 1070
    pointer(button, 'pointerdown', 1, 1065)
    pointer(button, 'pointerup', 1, 1070)
    expect(reached).toEqual(['pointerdown', 'pointerup'])

    clock.time = 1200
    pointer(button, 'pointerdown', 2, 1055)
    expect(reached).toEqual(['pointerdown', 'pointerup', 'pointerdown'])
  })
})
