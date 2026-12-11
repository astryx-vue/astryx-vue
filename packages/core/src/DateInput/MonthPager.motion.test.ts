/**
 * @file MonthPager.motion.test.ts
 * @input vitest (happy-dom)，粗指针、开着「减少动态效果」的 TouchDateSheet.vue，真的动画器
 * @output 减少动态效果时手指下的月历换月不滑动：手指松手和箭头翻月都在一次 200ms 的透明度下沉里换，轨道不做位移动画
 * @position 测试；MonthPager.vue 的翻页交给 composables/internal/usePager.ts，减少动效的替换由动画器做
 */

import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { exposeTouchEvents, touch } from '../gestures/__tests__/touchEvents'
import TouchDateSheet from './TouchDateSheet.vue'

interface Recorded { readonly keyframes: Keyframe[], readonly duration: number }

let recorded: Recorded[] = []
const originalAnimate = HTMLElement.prototype.animate
const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth')

function mockMedia(): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion: reduce') || query === '(pointer: coarse)',
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  }))
}

enableAutoUnmount(afterEach)

beforeEach(() => {
  recorded = []
  mockMedia()
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('astryx-date-touch-pager') ? 300 : 0
    },
  })
  HTMLElement.prototype.animate = function (this: HTMLElement, keyframes: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions) {
    if (this.classList.contains('astryx-date-touch-pager-track')) {
      const duration = typeof options === 'number' ? options : Number(options?.duration ?? 0)
      recorded.push({ keyframes: (keyframes ?? []) as Keyframe[], duration })
    }
    return originalAnimate.call(this, keyframes, options)
  } as typeof HTMLElement.prototype.animate
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  HTMLElement.prototype.animate = originalAnimate
  if (originalClientWidth)
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', originalClientWidth)
})

async function open(): Promise<void> {
  mount(TouchDateSheet, {
    attachTo: document.body,
    props: { selected: new Date(2026, 2, 21), min: new Date(2026, 0, 1), max: new Date(2026, 11, 31) },
  })
  await nextTick()
  await nextTick()
}

function title(): string | undefined {
  return document.querySelector('.astryx-date-touch-title')?.textContent?.trim()
}

/** 位移动画：轨道上带 transform 或 translate 的多帧动画。拖动中的跟手是单帧写入，不算。 */
function travels(): Recorded[] {
  return recorded.filter(entry => entry.keyframes.length > 1 && entry.keyframes.some(frame => frame.transform != null || frame.translate != null))
}

/** 下沉的前一半：100ms 里淡到 0（整次下沉 200ms，后一半在换好月之后淡回来）。 */
function expectHalfDip(): void {
  const fade = recorded.find(entry => entry.keyframes.some(frame => frame.opacity != null))!
  expect(Number(fade.keyframes[0]!.opacity)).toBe(1)
  const out = fade.keyframes.find(frame => Number(frame.opacity) === 0)!
  expect(Number(out.offset) * fade.duration).toBeCloseTo(100, 0)
}

describe('monthPager 减少动态效果', () => {
  it('手指拖过半个月松手：不滑行，在一次 200ms 的透明度下沉里落到下一个月', async () => {
    const restore = exposeTouchEvents()
    try {
      await open()
      const target = document.querySelector<HTMLElement>('[data-scroller="months"]')!
      let time = 1000
      const move = (type: string, x: number): void => {
        time += 120
        touch(type, target, { id: 1, x, y: 200 }, time, type === 'touchend')
      }
      move('touchstart', 250)
      for (const x of [230, 200, 170, 140, 110, 70, 60, 60])
        move('touchmove', x)
      move('touchend', 60)
      await flushPromises()
      await nextTick()
      expect(travels()).toHaveLength(0)
      expectHalfDip()
    }
    finally {
      restore()
    }
  })

  it('箭头翻月不滑动，在一次 200ms 的透明度下沉里换', async () => {
    await open()
    document.querySelector<HTMLButtonElement>('.astryx-date-touch-arrow[aria-label="Next month"]')!.click()
    await flushPromises()
    expect(title()).toBe('April 2026')
    expect(travels()).toHaveLength(0)
    expectHalfDip()
  })
})
