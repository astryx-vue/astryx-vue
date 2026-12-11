/**
 * @file MonthPager.multiTouch.test.ts
 * @input vitest (happy-dom)，粗指针（手机）下的 TouchDateSheet.vue，手写的多指 Touch Events
 * @output 一次手势从第一根手指落下算起、到最后一根抬起为止：中途加减手指不改归属，
 *   归日历的拖动不会半路放给面板，标题也不跳回去
 * @position 测试；归属由 pagerTouchSplit.ts 决定
 */

import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { installMonthPagerHarness, openSheet, settle, title, viewport } from './__tests__/monthPagerHarness'

vi.mock('../motion/animator', async (importOriginal) => {
  const { fakeAnimatorModule } = await import('../Lightbox/__tests__/fakeAnimator')
  return fakeAnimatorModule(await importOriginal())
})

installMonthPagerHarness()

interface Contact { id: number, x: number, y: number }

let clock = 50_000

/** 一次多指触摸事件：`changed` 是这一下变了的手指，`down` 是事件之后还按着的手指。 */
async function fingers(type: string, changed: Contact[], down: Contact[]): Promise<void> {
  clock += 16
  const target = viewport()
  const entry = (contact: Contact) => ({ identifier: contact.id, clientX: contact.x, clientY: contact.y, target })
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'changedTouches', { value: changed.map(entry) })
  Object.defineProperty(event, 'touches', { value: down.map(entry) })
  Object.defineProperty(event, 'timeStamp', { value: clock })
  target.dispatchEvent(event)
  await Promise.resolve()
}

/** 记下冒泡到月历外面（底部面板那一层）的 touchmove 次数。 */
function watchSheetMoves(): { count: () => number, stop: () => void } {
  let moves = 0
  const record = (): void => {
    moves += 1
  }
  document.body.addEventListener('touchmove', record)
  return { count: () => moves, stop: () => document.body.removeEventListener('touchmove', record) }
}

/** 第一根手指从 (280, 200) 横着拖过半个月，标题换到四月。 */
async function dragPastHalf(first: Contact): Promise<void> {
  await fingers('touchstart', [first], [first])
  for (const x of [260, 240, 200, 160, 110]) {
    first.x = x
    await fingers('touchmove', [first], [first])
  }
  await nextTick()
}

describe('monthPager 的一次手势里加减手指', () => {
  it('第二根手指落下再竖着走，拖动仍归日历，标题留在拖到的月份', async () => {
    await openSheet(new Date(2026, 2, 21))
    const sheet = watchSheetMoves()
    const first = { id: 1, x: 280, y: 200 }
    await dragPastHalf(first)
    expect(title()).toBe('April 2026')

    const second = { id: 2, x: 100, y: 300 }
    await fingers('touchstart', [second], [first, second])
    for (const dy of [5, 10, 15, 20]) {
      first.y += dy
      second.y += dy
      await fingers('touchmove', [first, second], [first, second])
    }
    await fingers('touchend', [second], [first])
    first.y += 20
    await fingers('touchmove', [first], [first])
    await nextTick()
    expect(sheet.count()).toBe(0)
    expect(title()).toBe('April 2026')

    await fingers('touchend', [first], [])
    await settle()
    expect(title()).toBe('April 2026')
    sheet.stop()
  })

  it('先落下的手指抬起、后落下的还按着，归属照旧，换那根手指接着量', async () => {
    await openSheet(new Date(2026, 2, 21))
    const sheet = watchSheetMoves()
    const first = { id: 1, x: 280, y: 200 }
    await dragPastHalf(first)
    const second = { id: 2, x: 100, y: 300 }
    await fingers('touchstart', [second], [first, second])
    await fingers('touchend', [first], [second])
    second.y += 30
    await fingers('touchmove', [second], [second])
    expect(sheet.count()).toBe(0)
    await fingers('touchend', [second], [])
    await settle()
    sheet.stop()
  })

  it('手指全抬起后，下一次手势重新定归属', async () => {
    await openSheet(new Date(2026, 2, 21))
    const first = { id: 1, x: 280, y: 200 }
    await dragPastHalf(first)
    await fingers('touchend', [first], [])
    await settle()
    const sheet = watchSheetMoves()
    const next = { id: 3, x: 150, y: 200 }
    await fingers('touchstart', [next], [next])
    for (const y of [204, 208, 214, 220]) {
      next.y = y
      await fingers('touchmove', [next], [next])
    }
    expect(sheet.count()).toBeGreaterThan(0)
    await fingers('touchend', [next], [])
    await settle()
    sheet.stop()
  })
})
