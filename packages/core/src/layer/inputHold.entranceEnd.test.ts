/**
 * @file inputHold.entranceEnd.test.ts
 * @output 呈现暂挡在进场播完的那一刻结束：之后的按压生效，哪怕暂挡自己的放开迟迟不来；
 *   进场之后第一帧的标记动画也结束它；内容里的动画、永不结束的、暂停的、滚动驱动的动画都不延长暂挡；
 *   动画器句柄按它曲线的终点结束；进场还在播时照常挡
 * @position packages/core/src/layer/inputHoldEntrance.ts 的单元测试
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { curveEnds } from '../motion/curveEnds'
import { subscribeInput } from '../utils/inputStream'
import { holdEntranceInput } from './holdEntranceInput'
import { holdInput, isInHeldLayer } from './inputHold'

const stops: (() => void)[] = []

afterEach(() => {
  for (const stop of stops.splice(0))
    stop()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function listenLikePressFeedback(): void {
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const)
    stops.push(subscribeInput(window, type, () => {}))
}

function setUp(): { layer: HTMLElement, page: HTMLButtonElement } {
  const page = document.createElement('button')
  const layer = document.createElement('div')
  document.body.append(page, layer)
  return { layer, page }
}

/** 永不 settle：暂挡自己的放开迟迟不来（主线程忙）。 */
const never = new Promise<void>(() => {})

interface FakeAnimationInit {
  startTime?: number | null
  endTime?: number
  playState?: string
  playbackRate?: number
  timeline?: AnimationTimeline | null
}

function fakeAnimation({ startTime = 0, endTime = 100, playState = 'running', playbackRate = 1, timeline = document.timeline }: FakeAnimationInit = {}): Animation {
  return {
    startTime,
    playState,
    playbackRate,
    timeline,
    ready: Promise.resolve(),
    finished: never,
    effect: { getComputedTiming: () => ({ endTime }) },
  } as unknown as Animation
}

/** 页面时钟上的 `time` 落下一根手指。 */
function fingerAt(target: EventTarget, time: number): boolean {
  vi.spyOn(performance, 'now').mockReturnValue(time + 1)
  const event = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 5 })
  Object.defineProperty(event, 'timeStamp', { value: time })
  const isHeard = target.dispatchEvent(event)
  target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 5 }))
  return isHeard
}

describe('呈现暂挡在进场播完处结束', () => {
  it('进场播完之后的按压生效，哪怕暂挡自己的放开还没来', () => {
    listenLikePressFeedback()
    const { layer, page } = setUp()
    const heard = vi.fn()
    page.addEventListener('pointerdown', heard)
    holdInput(layer, { until: never, scope: 'viewport', entrance: [fakeAnimation({ startTime: 1000, endTime: 200 })] })

    // 进场还在播：照常挡。
    fingerAt(page, 1100)
    expect(heard).not.toHaveBeenCalled()
    expect(isInHeldLayer(layer)).toBe(true)

    fingerAt(page, 1250)
    expect(heard).toHaveBeenCalledTimes(1)
    expect(isInHeldLayer(layer)).toBe(false)
  })

  it('浮层内容里更长、永不结束、暂停或滚动驱动的动画都不延长暂挡', () => {
    listenLikePressFeedback()
    const { layer, page } = setUp()
    const heard = vi.fn()
    page.addEventListener('pointerdown', heard)
    const content = document.createElement('div')
    layer.append(content)
    // 进场就是浮层自己的动画；内容的动画不在浮层自己的列表里。
    layer.getAnimations = () => [
      fakeAnimation({ startTime: 1000, endTime: 200 }),
      fakeAnimation({ startTime: 1000, endTime: Infinity }),
      fakeAnimation({ startTime: 1000, endTime: 5000, playState: 'paused' }),
      fakeAnimation({ startTime: 1000, endTime: 5000, playbackRate: 0 }),
      fakeAnimation({ startTime: 1000, endTime: 5000, timeline: {} as AnimationTimeline }),
    ]
    content.getAnimations = () => [fakeAnimation({ startTime: 1000, endTime: 5000 })]
    holdInput(layer, { until: never, scope: 'surface' })

    fingerAt(page, 1250)
    expect(isInHeldLayer(layer)).toBe(false)
  })

  it('动画器句柄按它曲线的终点结束，不等保持终值的尾巴', () => {
    listenLikePressFeedback()
    const { layer, page } = setUp()
    const handle = { finished: never, started: Promise.resolve(1000) }
    curveEnds.set(handle, 1300)
    holdInput(layer, { until: handle, scope: 'viewport' })

    fingerAt(page, 1200)
    expect(isInHeldLayer(layer)).toBe(true)
    fingerAt(page, 1300)
    expect(isInHeldLayer(layer)).toBe(false)
  })

  it('进场播完之后的第一帧，标记动画结束暂挡，不等任何按压', async () => {
    const { layer } = setUp()
    let onFinish: (() => void) | null = null
    let currentTime = 1100
    const timeline = {
      get currentTime() {
        return currentTime
      },
    }
    vi.spyOn(document, 'timeline', 'get').mockReturnValue(timeline as unknown as DocumentTimeline)
    vi.stubGlobal('KeyframeEffect', class {})
    vi.stubGlobal('Animation', class {
      startTime: number | null = null
      onfinish: (() => void) | null = null
      play(): void {
        onFinish = this.onfinish
      }
    })
    holdInput(layer, { until: never, scope: 'viewport', entrance: [fakeAnimation({ startTime: 1000, endTime: 200, timeline: document.timeline })] })
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(isInHeldLayer(layer)).toBe(true)
    expect(onFinish).toBeTypeOf('function')

    currentTime = 1200
    onFinish!()
    expect(isInHeldLayer(layer)).toBe(false)
  })
})

describe('holdEntranceInput 的进场', () => {
  it('滚动驱动的动画不算进场，什么都不挡', () => {
    const { layer } = setUp()
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('coarse'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    layer.getAnimations = () => [fakeAnimation({ timeline: {} as AnimationTimeline })]
    expect(holdEntranceInput(layer)).toBeNull()
  })
})
