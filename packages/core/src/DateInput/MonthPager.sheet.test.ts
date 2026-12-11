/**
 * @file MonthPager.sheet.test.ts
 * @input vitest (happy-dom)，粗指针（手机）下的 TouchDateSheet.vue，手势测试工具发出的 Touch Events
 * @output 手指下的月历和外面的底部面板按 UIKit 的规则分一次拖动（MEASUREMENTS.md M-DP01）：
 *   横竖任一方向走满 10px 时定归属，那时横向也走满了归日历，否则归面板；定之前的移动不交给面板
 * @position 测试；MonthPager.vue 用 pagerTouchSplit.ts 拦住归它的触摸
 */

import { describe, expect, it, vi } from 'vitest'
import { finger, installMonthPagerHarness, openSheet, settle, title, viewport } from './__tests__/monthPagerHarness'

vi.mock('../motion/animator', async (importOriginal) => {
  const { fakeAnimatorModule } = await import('../Lightbox/__tests__/fakeAnimator')
  return fakeAnimatorModule(await importOriginal())
})

installMonthPagerHarness()

/** 记下冒泡到月历外面（底部面板那一层）的触摸事件。 */
function watchAncestor(): { seen: string[], stop: () => void } {
  const seen: string[] = []
  const record = (event: Event): void => {
    seen.push(event.type)
  }
  const types = ['touchstart', 'touchmove']
  for (const type of types)
    document.body.addEventListener(type, record)
  return { seen, stop: () => types.forEach(type => document.body.removeEventListener(type, record)) }
}

/** 从 (150, 200) 起，按给出的位移一下一下地拖，再抬起。 */
async function dragThrough(points: ReadonlyArray<readonly [number, number]>): Promise<void> {
  const target = viewport()
  await finger('touchstart', target, 150, 200)
  for (const [dx, dy] of points)
    await finger('touchmove', target, 150 + dx, 200 + dy)
  const last = points.at(-1) ?? [0, 0]
  await finger('touchend', target, 150 + last[0], 200 + last[1])
  await settle()
}

/** 沿偏离水平 `degrees` 度的方向往左走 `count` 步，每步 `step` px。 */
function stepsAlong(degrees: number, step: number, count: number): Array<readonly [number, number]> {
  const radians = (degrees * Math.PI) / 180
  return Array.from({ length: count }, (_, i) => [-Math.cos(radians) * step * (i + 1), Math.sin(radians) * step * (i + 1)] as const)
}

describe('monthPager 在底部面板里定归属', () => {
  // 第一下就越过 10px 的几组位移，取自 UIKit 实验室的采样。
  it.each([
    [10, 11, 'calendar'],
    [10, 13, 'calendar'],
    [10.7, 12.7, 'calendar'],
    [9.7, 11.3, 'sheet'],
    [8, 10.3, 'sheet'],
    [8.7, 12.3, 'sheet'],
  ] as const)('第一下越过 10px 时在 (%f, %f)，这次拖动归 %s', async (dx, dy, owner) => {
    await openSheet(new Date(2026, 2, 21))
    const ancestor = watchAncestor()
    await dragThrough([[-dx, dy], [-dx * 2, dy * 2], [-dx * 4, dy * 4]])
    expect(ancestor.seen.includes('touchmove')).toBe(owner === 'sheet')
    ancestor.stop()
  })

  it('不超过 45° 的拖动留在日历里', async () => {
    await openSheet(new Date(2026, 2, 21))
    const ancestor = watchAncestor()
    await dragThrough(stepsAlong(42, 12, 8))
    expect(ancestor.seen).not.toContain('touchmove')
    ancestor.stop()
  })

  it('比 45° 陡的快速拖动，第一下横向就跳过 10px，也归日历', async () => {
    await openSheet(new Date(2026, 2, 21))
    const ancestor = watchAncestor()
    await dragThrough(stepsAlong(55, 20, 5))
    expect(ancestor.seen).not.toContain('touchmove')
    ancestor.stop()
  })

  it('比 45° 陡的慢拖动归面板，日历不翻', async () => {
    await openSheet(new Date(2026, 2, 21))
    const ancestor = watchAncestor()
    await dragThrough(stepsAlong(55, 3.3, 30))
    expect(ancestor.seen).toContain('touchmove')
    expect(title()).toBe('March 2026')
    ancestor.stop()
  })

  it('走满 10px 之前的移动一律不交给面板，按下照常往上传', async () => {
    await openSheet(new Date(2026, 2, 21))
    const target = viewport()
    const ancestor = watchAncestor()
    await finger('touchstart', target, 150, 200)
    // 面板 8px 就会起拖：这几下要是放过去，面板会抢在定归属之前动起来。
    await finger('touchmove', target, 145, 206)
    await finger('touchmove', target, 143, 208.5)
    expect(ancestor.seen).toEqual(['touchstart'])
    // 竖向先走满 10px：从这一下起归面板。
    await finger('touchmove', target, 142, 210.3)
    expect(ancestor.seen).toEqual(['touchstart', 'touchmove'])
    await finger('touchend', target, 142, 210.3)
    ancestor.stop()
  })
})
