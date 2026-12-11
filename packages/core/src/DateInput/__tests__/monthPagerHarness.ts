/**
 * @file monthPagerHarness.ts
 * @input vitest、happy-dom、手势测试工具、Lightbox 测试共用的假动画器
 * @output installMonthPagerHarness 和一组小工具：粗指针、Touch Events、300px 宽的月历视口，
 *   一根手指的触摸、打开面板、读标题和 Tab 停靠点、读轨道位置
 * @position 手指下月历（MonthPager.vue）测试的共用工具。调用方自己在文件顶上
 *   `vi.mock('../motion/animator', …)` 换成假动画器（vi.mock 只在测试文件里提升）。
 */

import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { nextTick } from 'vue'
import { coarsePrimaryPointer } from '../../gestures/__tests__/pointerQuery'
import { exposeTouchEvents, touch } from '../../gestures/__tests__/touchEvents'
import { animators } from '../../Lightbox/__tests__/fakeAnimator'
import TouchDateSheet from '../TouchDateSheet.vue'

/** 视口宽 300：一个月一屏。 */
export const PANE = 300

/** 粗指针、Touch Events 和月历视口的宽度，测试文件结束时撤销。 */
export function installMonthPagerHarness(): void {
  let restoreTouchEvents: () => void = () => {}
  let restorePointer: () => void = () => {}
  const originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth')

  beforeAll(() => {
    restoreTouchEvents = exposeTouchEvents()
    restorePointer = coarsePrimaryPointer()
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList.contains('astryx-date-touch-pager') ? PANE : 0
      },
    })
  })

  afterAll(() => {
    if (originalClientWidth)
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', originalClientWidth)
    restorePointer()
    restoreTouchEvents()
  })

  enableAutoUnmount(afterEach)
  afterEach(() => {
    animators.length = 0
    document.body.innerHTML = ''
  })
}

let clock = 10_000

/** 一根手指的一下（`step` 毫秒之后），再等浏览器在下一下之前跑的微任务。 */
export async function finger(type: string, target: Element, x: number, y: number, step = 16): Promise<void> {
  clock += step
  touch(type, target, { id: 1, x, y }, clock, type === 'touchend')
  await Promise.resolve()
}

export async function settle(): Promise<void> {
  await flushPromises()
  await nextTick()
  await flushPromises()
}

export async function openSheet(selected: Date, min = new Date(2026, 0, 1), max = new Date(2026, 11, 31)): Promise<ReturnType<typeof mount>> {
  const wrapper = mount(TouchDateSheet, { attachTo: document.body, props: { selected, min, max } })
  await nextTick()
  await nextTick()
  return wrapper
}

export function viewport(): HTMLElement {
  return document.querySelector<HTMLElement>('[data-scroller="months"]')!
}

export function track(): Element {
  return viewport().querySelector('.astryx-date-touch-pager-track')!
}

export function title(): string {
  return document.querySelector('.astryx-date-touch-title')?.textContent?.trim() ?? ''
}

export function pane(label: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[role="grid"][aria-label="${label}"]`)
}

export function tabStops(): string[] {
  return [...viewport().querySelectorAll<HTMLElement>('[data-date]')]
    .filter(day => day.getAttribute('tabindex') === '0')
    .map(day => day.dataset.date ?? '')
}

/** 轨道动画器最后一次被要求去的横向位置。 */
export function trackX(): number | undefined {
  const element = track()
  return animators.find(animator => animator.element === element)?.values.get('x')
}

export async function clickArrow(label: 'Next month' | 'Previous month'): Promise<void> {
  document.querySelector<HTMLButtonElement>(`.astryx-date-touch-arrow[aria-label="${label}"]`)!.click()
  await nextTick()
}
