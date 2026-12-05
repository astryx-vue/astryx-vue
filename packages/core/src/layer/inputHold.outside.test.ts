/**
 * @file inputHold.outside.test.ts
 * @output 暂挡的 `'outside'` 范围：浮层外面手指的轻点被挡到结束、抬起时关掉浮层，迟到的鼠标
 *   click 也到不了下面；按在浮层、触发器、算在里面的元素和装着浮层的 closed shadow root 里的
 *   照常；外面的按压开始平移就关、移动不取消；最新的范围说了算；鼠标不挡；只挡外面时不记帧；
 *   呈现的迟到按压什么都不关
 * @position packages/core/src/layer/inputHold.ts 和 inputHoldPress.ts 的单元测试
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { holdInput } from './inputHold'
import { hasPanBegun } from './useMenuEntranceHold'

const releases: (() => void)[] = []

afterEach(() => {
  for (const release of releases.splice(0))
    release()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function stamp<E extends Event>(event: E, time: number | undefined): E {
  if (time != null)
    Object.defineProperty(event, 'timeStamp', { value: time })
  return event
}

function pointer(target: Element, type: string, pointerType: string, pointerId = 1, init: PointerEventInit = {}, time?: number): PointerEvent {
  const event = stamp(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType, pointerId, ...init }), time)
  target.dispatchEvent(event)
  return event
}

function touch(target: Element, type: string, identifier: number, down: number, time?: number): Event {
  const event = stamp(new Event(type, { bubbles: true, cancelable: true, composed: true }), time)
  const list = [{ identifier, target }]
  Object.defineProperty(event, 'changedTouches', { value: list })
  Object.defineProperty(event, 'touches', { value: down > 0 ? list : [] })
  target.dispatchEvent(event)
  return event
}

function click(target: Element, pointerType: string): MouseEvent {
  const event = new PointerEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1, pointerType })
  target.dispatchEvent(event)
  return event
}

/** 手指的一次轻点：两个起点、两个终点和它的 click。 */
function tap(target: Element, id: number): void {
  pointer(target, 'pointerdown', 'touch', id)
  touch(target, 'touchstart', id, 1)
  pointer(target, 'pointerup', 'touch', id)
  touch(target, 'touchend', id, 0)
  click(target, 'touch')
}

function mountLayer(parent: Node = document.body): HTMLElement {
  const layer = document.createElement('div')
  parent.appendChild(layer)
  return layer
}

/** 一个按钮，记下到达它的按压事件。 */
function recorder(parent: Node = document.body): { button: HTMLButtonElement, reached: string[] } {
  const button = document.createElement('button')
  parent.appendChild(button)
  const reached: string[] = []
  for (const type of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'])
    button.addEventListener(type, event => reached.push(event.type))
  return { button, reached }
}

function holdOutside(layer: Element, { owner = null, contains }: { owner?: Element | null, contains?: (target: EventTarget) => boolean } = {}): { onOutside: ReturnType<typeof vi.fn>, release: () => void } {
  const onOutside = vi.fn()
  const release = holdInput(layer, { scope: 'outside', owner, contains, onOutside, hasPanBegun })
  releases.push(release)
  return { onOutside, release }
}

function clockAt(time: number): { time: number } {
  const clock = { time }
  vi.spyOn(window.performance, 'now').mockImplementation(() => clock.time)
  return clock
}

function framesOn(clock: { time: number }): { draw: (...times: number[]) => void, waiting: () => number } {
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
    waiting: () => waiting.size,
  }
}

const at60Hz = (from: number, count: number): number[] => Array.from({ length: count }, (_, index) => from + (index * 1000) / 60)

describe('holdInput 的 \'outside\' 范围', () => {
  it('把浮层外面手指的轻点挡到结束，抬起时关掉浮层；主屏幕 web app 里写着鼠标的迟到 click 也到不了下面', () => {
    const layer = mountLayer()
    const { button, reached } = recorder()
    const { onOutside } = holdOutside(layer)
    const down = pointer(button, 'pointerdown', 'touch', 3)
    const start = touch(button, 'touchstart', 3, 1)
    expect(onOutside).not.toHaveBeenCalled()
    pointer(button, 'pointerup', 'touch', 3)
    expect(onOutside).toHaveBeenCalledTimes(1)
    const end = touch(button, 'touchend', 3, 0)
    click(button, 'mouse')
    expect(down.defaultPrevented).toBe(true)
    // touchstart 不取消：在触摸本身上起作用的原生控件照样能用，双指缩放也照样。
    expect(start.defaultPrevented).toBe(false)
    expect(end.defaultPrevented).toBe(true)
    expect(reached).toEqual([])
  })

  it('按在浮层、它的触发器和算在里面的元素上的照常，不关浮层', () => {
    const layer = mountLayer()
    const onLayer = recorder(layer)
    const owner = recorder()
    const flyout = document.createElement('div')
    flyout.className = 'flyout'
    document.body.append(flyout)
    const inFlyout = recorder(flyout)
    const { onOutside } = holdOutside(layer, {
      owner: owner.button,
      contains: target => target instanceof Element && target.classList.contains('flyout'),
    })
    tap(onLayer.button, 4)
    tap(owner.button, 5)
    tap(inFlyout.button, 6)
    expect(onLayer.reached).toEqual(['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click'])
    expect(owner.reached).toEqual(['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click'])
    expect(inFlyout.reached).toEqual(['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click'])
    expect(onOutside).not.toHaveBeenCalled()
  })

  it.each(['open', 'closed'] as const)('浮层在 closed shadow root 里的 %s shadow root 中：按在外层根里的算浮层的，按在外面的照样挡', (innerMode) => {
    const outerHost = document.createElement('div')
    document.body.append(outerHost)
    const outer = outerHost.attachShadow({ mode: 'closed' })
    const innerHost = document.createElement('div')
    outer.append(innerHost)
    const inner = innerHost.attachShadow({ mode: innerMode })
    const besideLayer = recorder(outer)
    const layer = mountLayer(inner)
    const { onOutside } = holdOutside(layer)
    tap(besideLayer.button, 6)
    expect(besideLayer.reached).toEqual(['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click'])
    expect(onOutside).not.toHaveBeenCalled()
    const outside = recorder()
    tap(outside.button, 7)
    expect(outside.reached).toEqual([])
    expect(onOutside).toHaveBeenCalledTimes(1)
  })

  it('外面的按压开始平移时关掉浮层，它的移动一个都不取消，页面照样滚动', () => {
    const layer = mountLayer()
    const { button, reached } = recorder()
    const { onOutside } = holdOutside(layer)
    pointer(button, 'pointerdown', 'touch', 6, { clientX: 10, clientY: 100 })
    const start = touch(button, 'touchstart', 6, 1)
    pointer(button, 'pointermove', 'touch', 6, { clientX: 10, clientY: 95 })
    expect(onOutside).not.toHaveBeenCalled()
    pointer(button, 'pointermove', 'touch', 6, { clientX: 10, clientY: 85 })
    expect(onOutside).toHaveBeenCalledTimes(1)
    const move = touch(button, 'touchmove', 6, 1)
    // 浏览器接走平移。
    pointer(button, 'pointercancel', 'touch', 6, { clientX: 10, clientY: 85 })
    touch(button, 'touchend', 6, 0)
    expect(start.defaultPrevented).toBe(false)
    expect(move.defaultPrevented).toBe(false)
    expect(onOutside).toHaveBeenCalledTimes(1)
    expect(reached).toEqual([])
  })

  it('最新的范围说了算，它结束后下面那个又接着挡', () => {
    const outerLayer = mountLayer()
    const innerLayer = mountLayer()
    const { button, reached } = recorder()
    const outerHold = holdOutside(outerLayer)
    const innerHold = holdOutside(innerLayer)
    tap(button, 7)
    expect(innerHold.onOutside).toHaveBeenCalledTimes(1)
    expect(outerHold.onOutside).not.toHaveBeenCalled()
    innerHold.release()
    tap(button, 8)
    expect(outerHold.onOutside).toHaveBeenCalledTimes(1)
    expect(reached).toEqual([])
  })

  it('外面的按压随它的手势结束：浮层放开之后，下一下照常到达页面', () => {
    const layer = mountLayer()
    const { button, reached } = recorder()
    const { release } = holdOutside(layer)
    tap(button, 9)
    release()
    tap(button, 10)
    expect(reached).toEqual(['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click'])
  })

  it('从不挡鼠标的按压', () => {
    const layer = mountLayer()
    const { button, reached } = recorder()
    const { onOutside } = holdOutside(layer)
    pointer(button, 'pointerdown', 'mouse')
    pointer(button, 'pointerup', 'mouse')
    click(button, 'mouse')
    expect(reached).toEqual(['pointerdown', 'pointerup', 'click'])
    expect(onOutside).not.toHaveBeenCalled()
  })

  it('只挡外面时一帧都不记，连外面的轻点也不；下面的呈现放开时停掉它的帧请求', () => {
    const clock = clockAt(1000)
    const frames = framesOn(clock)
    const layer = mountLayer()
    const { button } = recorder()
    const { onOutside } = holdOutside(layer)
    expect(frames.waiting()).toBe(0)
    pointer(button, 'pointerdown', 'touch', 1, {}, 1000)
    pointer(button, 'pointerup', 'touch', 1, {}, 1010)
    expect(onOutside).toHaveBeenCalledTimes(1)
    expect(frames.waiting()).toBe(0)
    const release = holdInput(layer, { until: new Promise(() => {}), scope: 'viewport' })
    expect(frames.waiting()).toBe(1)
    frames.draw(...at60Hz(1000, 3))
    expect(frames.waiting()).toBe(1)
    release()
    expect(frames.waiting()).toBe(0)
  })

  it('呈现结束后迟到的按压归那次呈现：什么都不关；时间在放开之后的一下关掉浮层', () => {
    const clock = clockAt(1000)
    const frames = framesOn(clock)
    const layer = mountLayer()
    const { button, reached } = recorder()
    const { onOutside } = holdOutside(layer)
    const release = holdInput(layer, { until: new Promise(() => {}), scope: 'viewport' })
    frames.draw(...at60Hz(1000, 4))
    // 长任务结束了暂挡：放开在一帧之后 100ms 才来。
    clock.time = 1150
    release()
    clock.time = 1160
    pointer(button, 'pointerdown', 'touch', 1, {}, 1140)
    clock.time = 1200
    pointer(button, 'pointerup', 'touch', 1, {}, 1200)
    click(button, 'touch')
    expect(reached).toEqual([])
    expect(onOutside).not.toHaveBeenCalled()
    clock.time = 1300
    pointer(button, 'pointerdown', 'touch', 2, {}, 1300)
    pointer(button, 'pointerup', 'touch', 2, {}, 1310)
    expect(reached).toEqual([])
    expect(onOutside).toHaveBeenCalledTimes(1)
  })
})
