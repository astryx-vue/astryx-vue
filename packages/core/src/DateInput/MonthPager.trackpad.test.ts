/**
 * @file MonthPager.trackpad.test.ts
 * @input vitest (happy-dom)，粗指针下的 TouchDateSheet.vue，触控板的横向滚轮事件，假时钟
 * @output 手指下的月历被触控板横扫时，松手才按翻页规则落定：走不到十分之一页的慢扫留在原月，
 *   扫过半页翻一个月
 * @position 测试；MonthPager.vue 的翻页器（composables/internal/usePager.ts）收触控板横扫
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { wheelEvent } from '../gestures/__tests__/wheelEvent'
import { installMonthPagerHarness, openSheet, title, viewport } from './__tests__/monthPagerHarness'

vi.mock('../motion/animator', async (importOriginal) => {
  const { fakeAnimatorModule } = await import('../Lightbox/__tests__/fakeAnimator')
  return fakeAnimatorModule(await importOriginal())
})

installMonthPagerHarness()

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

/** 触控板的一下横向滚动：精确的像素增量，旧的 `wheelDeltaX` 是增量的三倍。 */
function trackpadScroll(element: Element, dx: number): void {
  const event = wheelEvent('wheel', { deltaX: dx, deltaMode: 0, bubbles: true, cancelable: true, clientX: 150, clientY: 200 })
  Object.defineProperty(event, 'wheelDeltaX', { value: -3 * dx })
  Object.defineProperty(event, 'wheelDeltaY', { value: 0 })
  element.dispatchEvent(event)
}

async function advance(ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms)
  await nextTick()
}

describe('monthPager 触控板横扫', () => {
  it('慢慢扫 30px（不到十分之一页）留在原月', async () => {
    await openSheet(new Date(2026, 2, 21))
    const target = viewport()
    for (let i = 0; i < 5; i++) {
      trackpadScroll(target, 6)
      await advance(40)
    }
    // 最后一下滚轮之后 220ms 这次横扫才结束，然后落定。
    await advance(900)
    expect(title()).toBe('March 2026')
  })

  it('扫过半页翻一个月', async () => {
    await openSheet(new Date(2026, 2, 21))
    const target = viewport()
    for (let i = 0; i < 40; i++) {
      trackpadScroll(target, 6.5)
      await advance(8)
    }
    await advance(900)
    expect(title()).toBe('April 2026')
  })
})
