/**
 * @file useRefreshControl.crossFade.test.ts
 * @input vitest（happy-dom）、useRefreshControl、替换掉的 playReducedMotionCrossFade
 * @output 证明减少动态效果下手机上的松手和结束通过副本交叉淡化列表（不再先淡出再淡入、中间空白），
 *   副本挂在滚动视图外、看不出的移动不建副本、复制不了的内容退回引擎的淡出淡入，以及开始刷新和
 *   卸载会结束进行中的交叉淡化
 * @position 单元测试；副本本身见 core 的 reducedMotionCrossFade.test.ts
 */

import type * as Touch from '@astryx-vue/core/internal/touch'
import type { MotionEngine } from '@astryx-vue/core/internal/touch'
import type * as MotionEngineModule from '../internal/useMotionEngine'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { content, followEventClock, mountRefresh, pull, reveal, settleFrames, translateY, unmountAll, useTouchScreen } from './testing/refreshTestKit'

interface FakeCrossFade {
  element: HTMLElement
  clip: HTMLElement | null
  duration: number
  cancel: ReturnType<typeof vi.fn>
  finish: (done: boolean) => void
}

const state = vi.hoisted(() => ({
  fades: [] as unknown[],
  // 复制不了的内容：交叉淡化给 null。
  refuse: false,
  animators: [] as unknown[],
}))

vi.mock('@astryx-vue/core/internal/touch', async (importOriginal) => {
  const real = await importOriginal<typeof Touch>()
  return {
    ...real,
    playReducedMotionCrossFade: (element: HTMLElement, fade: { duration: number }, land: () => void, clip: HTMLElement | null = null) => {
      if (state.refuse)
        return null
      land()
      let finish: (done: boolean) => void = () => {}
      const finished = new Promise<boolean>((resolve) => {
        finish = resolve
      })
      const cancel = vi.fn(() => finish(false))
      state.fades.push({ element, clip, duration: fade.duration, cancel, finish } satisfies FakeCrossFade)
      return { cancel, finished }
    },
  }
})

vi.mock('../internal/useMotionEngine', async (importOriginal) => {
  const real = await importOriginal<typeof MotionEngineModule>()
  return {
    ...real,
    useMotionEngine: (...args: Parameters<typeof real.useMotionEngine>): ReturnType<typeof real.useMotionEngine> => {
      const result = real.useMotionEngine(...args)
      state.animators.push(result.animator)
      return result
    },
  }
})

function fades(): FakeCrossFade[] {
  return state.fades as FakeCrossFade[]
}

function contentAnimator(): MotionEngine {
  return state.animators.at(-2) as MotionEngine
}

beforeEach(() => {
  state.fades.length = 0
  state.animators.length = 0
  state.refuse = false
  useTouchScreen(true, { reduced: true })
  Object.defineProperty(HTMLElement.prototype, 'animate', { value: undefined, configurable: true })
})

afterEach(() => {
  unmountAll()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  Reflect.deleteProperty(HTMLElement.prototype, 'animate')
  document.body.innerHTML = ''
})

describe('减少动态效果下 useRefreshControl 的交叉淡化', () => {
  it('手指松手回到顶部时列表通过副本交叉淡化，副本挂在滚动视图外，指示器等它结束才复位', async () => {
    await mountRefresh({ onRefresh: () => {} })
    const animate = vi.spyOn(contentAnimator(), 'animate')
    pull(content(), [20, 20, 20, 10])
    expect(fades()).toHaveLength(1)
    const [fade] = fades()
    expect(fade!.element).toBe(content())
    expect(fade!.clip).toBe(document.querySelector('[data-testid="list"]'))
    expect(fade!.duration).toBeGreaterThan(0)
    // 列表直接落到顶部，引擎没有播先淡出再淡入的回落。
    expect(translateY(content())).toBe(0)
    expect(animate).not.toHaveBeenCalled()
    expect(Number(reveal())).toBeGreaterThan(0)
    fade!.finish(true)
    await settleFrames()
    expect(reveal()).toBe('0')
  })

  it('没开减少动态效果时松手照常回落，不建副本', async () => {
    useTouchScreen(true)
    await mountRefresh({ onRefresh: () => {} })
    const animate = vi.spyOn(contentAnimator(), 'animate')
    pull(content(), [20, 20, 20, 10])
    expect(fades()).toEqual([])
    expect(animate).toHaveBeenCalled()
  })

  it('复制不了的内容退回引擎的回落', async () => {
    state.refuse = true
    await mountRefresh({ onRefresh: () => {} })
    const animate = vi.spyOn(contentAnimator(), 'animate')
    pull(content(), [20, 20, 20, 10])
    expect(animate).toHaveBeenCalled()
  })

  it('刷新结束时列表交叉淡化到顶部；刷新中又开始的刷新停下它、留住内边距', async () => {
    followEventClock()
    let finish: () => void = () => {}
    const isRefreshing = ref<boolean | undefined>(undefined)
    await mountRefresh({ onRefresh: () => new Promise<void>((done) => {
      finish = done
    }), isRefreshing })
    content().style.setProperty('--astryx-duration-medium', '450ms')
    pull(content(), [30, 30, 30, 30])
    await settleFrames()
    // 落到内边距的松手也交叉淡化。
    expect(fades()).toHaveLength(1)
    fades()[0]!.finish(true)
    expect(translateY(content())).toBeCloseTo(60, 5)
    const play = vi.spyOn(contentAnimator(), 'play')
    finish()
    await settleFrames()
    expect(fades()).toHaveLength(2)
    const end = fades()[1]!
    expect(translateY(content())).toBe(0)
    expect(play.mock.calls.filter(([curves]) => curves.y != null)).toEqual([])
    // 代码在结束的交叉淡化中途又开始刷新：交叉淡化停下，内边距留着。
    isRefreshing.value = true
    await settleFrames()
    expect(end.cancel).toHaveBeenCalled()
    expect(translateY(content())).toBeCloseTo(60, 5)
  })

  it('卸载时结束进行中的交叉淡化', async () => {
    await mountRefresh({ onRefresh: () => {} })
    pull(content(), [20, 20, 20, 10])
    const [fade] = fades()
    unmountAll()
    expect(fade!.cancel).toHaveBeenCalled()
  })
})
