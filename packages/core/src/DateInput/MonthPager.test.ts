/**
 * @file MonthPager.test.ts
 * @input vitest (happy-dom)，粗指针（手机）下的 TouchDateSheet.vue，手势测试工具发出的 Touch Events
 * @output 手指下的月历像 UIDatePicker 一样按月翻页：拖过半个月或轻扫翻一个月、标题随拖动过半就换、
 *   箭头点名月份且滚动中再点接着翻、PageUp/PageDown 按月、加 Shift 按年移焦点、只有显示的月份有 Tab 停靠点；
 *   关掉月份、年份滚轮后日历直接停在滚轮选的月份
 * @position 测试；TouchDateSheet.vue 在粗指针下渲染 MonthPager.vue，翻页器是 composables/internal/usePager.ts
 */

import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { animators, callsOf } from '../Lightbox/__tests__/fakeAnimator'
import {
  clickArrow,
  finger,
  installMonthPagerHarness,
  openSheet,
  pane,
  PANE,
  settle,
  tabStops,
  title,
  track,
  trackX,
  viewport,
} from './__tests__/monthPagerHarness'
import PickerWheel from './PickerWheel.vue'

vi.mock('../motion/animator', async (importOriginal) => {
  const { fakeAnimatorModule } = await import('../Lightbox/__tests__/fakeAnimator')
  return fakeAnimatorModule(await importOriginal())
})

installMonthPagerHarness()

const open = openSheet

describe('monthPager 按月翻页', () => {
  it('手指下日历是翻页月历，不是原生滚动的月份滚动器', async () => {
    await open(new Date(2026, 2, 21))
    expect(viewport().classList.contains('astryx-date-touch-pager')).toBe(true)
    expect(document.querySelector('.astryx-date-touch-scroller')).toBeNull()
  })

  it('慢慢拖不到半个月就回原位，拖过半个月翻到下一个月', async () => {
    await open(new Date(2026, 2, 21))
    const target = viewport()
    await finger('touchstart', target, 250, 200)
    for (const x of [235, 220, 205, 190, 175, 160, 160])
      await finger('touchmove', target, x, 200, 120)
    await finger('touchend', target, 160, 200, 120)
    await settle()
    expect(title()).toBe('March 2026')
    expect(trackX()).toBe(-2 * PANE)

    await finger('touchstart', target, 250, 200)
    for (const x of [230, 200, 170, 140, 110, 70, 60, 60])
      await finger('touchmove', target, x, 200, 120)
    await finger('touchend', target, 60, 200, 120)
    await settle()
    expect(title()).toBe('April 2026')
    expect(trackX()).toBe(-3 * PANE)
  })

  it('标题跟着拖动走，内容过半才换月', async () => {
    await open(new Date(2026, 2, 21))
    const target = viewport()
    await finger('touchstart', target, 280, 200)
    for (const x of [260, 240, 220, 200, 160])
      await finger('touchmove', target, x, 200, 60)
    // 拖了 120px，不到半个月。
    expect(title()).toBe('March 2026')
    await finger('touchmove', target, 110, 200, 60)
    // 拖了 170px，过了半个月：手指还没抬，标题已经换了。
    await nextTick()
    expect(title()).toBe('April 2026')
    await finger('touchend', target, 110, 200, 60)
    await settle()
  })

  it('一次轻扫只翻一个月', async () => {
    await open(new Date(2026, 2, 21))
    const target = viewport()
    await finger('touchstart', target, 290, 200)
    for (const x of [250, 200, 150, 100, 40, 10])
      await finger('touchmove', target, x, 200, 8)
    await finger('touchend', target, 10, 200, 8)
    await settle()
    expect(title()).toBe('April 2026')
    expect(trackX()).toBe(-3 * PANE)
  })

  it('箭头点下就换标题，滚动中再点从那个月接着翻，目标月已经挂好', async () => {
    await open(new Date(2026, 2, 21))
    await clickArrow('Next month')
    expect(title()).toBe('April 2026')
    await clickArrow('Next month')
    expect(title()).toBe('May 2026')
    expect(pane('May 2026')).not.toBeNull()
    await settle()
    expect(trackX()).toBe(-4 * PANE)
    // 箭头走 setContentOffset(_:animated:) 的曲线，是一段动画，不是直接到位。
    expect(callsOf(track()).filter(call => call.name === 'play')).toHaveLength(2)
  })

  it('手指下只有正在显示的月份有 Tab 停靠点，换月后停靠点跟过去', async () => {
    await open(new Date(2026, 2, 21), new Date(2025, 0, 1))
    // 旁边的月份也挂着，只是在屏幕外。
    expect(pane('April 2026')!.querySelectorAll('button')).toHaveLength(42)
    expect(tabStops()).toEqual(['2026-03-21'])
    await clickArrow('Next month')
    expect(tabStops()).toEqual(['2026-04-01'])
  })

  it('溢出到相邻月份的日期不可 Tab，屏幕外的月份一个停靠点都没有', async () => {
    await open(new Date(2026, 3, 1))
    const tabbableIn = (label: string): string[] =>
      [...pane(label)!.querySelectorAll<HTMLElement>('button[tabindex="0"]')].map(day => day.dataset.date ?? '')
    expect(tabbableIn('April 2026')).toEqual(['2026-04-01'])
    expect(tabbableIn('March 2026')).toEqual([])
  })

  it('pageUp/PageDown 按月移焦点，加 Shift 按年，标题跟着焦点走', async () => {
    await open(new Date(2026, 2, 21), new Date(2025, 0, 1))
    const day = pane('March 2026')!.querySelector<HTMLButtonElement>('[data-date="2026-03-21"]')!
    day.focus()
    day.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }))
    await settle()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-04-21')
    expect(title()).toBe('April 2026')
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', shiftKey: true, bubbles: true }))
    await settle()
    expect(document.activeElement?.getAttribute('data-date')).toBe('2025-04-21')
    expect(title()).toBe('April 2025')
    // 一年太远，不值得做动画：直接到位。
    expect(trackX()).toBe(-3 * PANE)
  })
})

describe('monthPager 到了可选范围的头', () => {
  it('划到最后一个月时，聚焦的下一月箭头藏起来，焦点交给上一月箭头，不掉出面板', async () => {
    await open(new Date(2026, 10, 10))
    const next = document.querySelector<HTMLButtonElement>('.astryx-date-touch-arrow[aria-label="Next month"]')!
    next.focus()
    const target = viewport()
    await finger('touchstart', target, 250, 200)
    for (const x of [230, 200, 170, 140, 110, 70, 60, 60])
      await finger('touchmove', target, x, 200, 120)
    await finger('touchend', target, 60, 200, 120)
    await settle()
    expect(title()).toBe('December 2026')
    expect(next.hasAttribute('data-unavailable')).toBe(true)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Previous month')
  })
})

describe('monthPager 和月份、年份滚轮', () => {
  async function toggleWheels(): Promise<void> {
    document.querySelector<HTMLButtonElement>('.astryx-date-touch-title')!.click()
    await nextTick()
    await nextTick()
  }

  it('关掉滚轮后日历直接停在滚轮选的月份，不回弹也不再滚一次', async () => {
    const wrapper = await open(new Date(2026, 2, 21))
    await toggleWheels()
    wrapper.findAllComponents(PickerWheel)[0]!.vm.$emit('update:modelValue', '1')
    await nextTick()
    expect(title()).toBe('January 2026')
    animators.length = 0
    await toggleWheels()
    await settle()
    expect(title()).toBe('January 2026')
    expect(pane('January 2026')).not.toBeNull()
    expect(trackX()).toBe(0)
    expect(callsOf(track()).some(call => call.name === 'play' || call.name === 'animate')).toBe(false)
    // 手指下滚轮带着已选日期走，这是滚轮的改动；开关本身不再改日期。
    const picks = wrapper.emitted('pick') ?? []
    await toggleWheels()
    await toggleWheels()
    expect(wrapper.emitted('pick') ?? []).toHaveLength(picks.length)
  })

  it('开关月份、年份滚轮不改日历里的日期，也不报别的月份', async () => {
    const wrapper = await open(new Date(2026, 2, 21))
    await toggleWheels()
    await toggleWheels()
    await settle()
    expect(wrapper.emitted('pick')).toBeUndefined()
    expect(title()).toBe('March 2026')
    expect(tabStops()).toEqual(['2026-03-21'])
    expect(viewport().querySelector('.is-selected')?.getAttribute('data-date')).toBe('2026-03-21')
  })
})
