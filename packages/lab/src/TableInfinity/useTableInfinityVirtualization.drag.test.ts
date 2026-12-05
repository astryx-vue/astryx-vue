/**
 * @file useTableInfinityVirtualization.drag.test.ts
 * @input vitest（happy-dom）、core Table 和测试挂载件
 * @output 证明拖滑块跳出挂载窗口时只挂可见的行或列，停下 100ms 且 3 帧后补回缓冲区，
 *   两条轴各自计时，键盘、滚轮、点轨道和跳转始终挂完整窗口
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { frame, key, mountFixture, scrollbar, table, viewport, wheel } from './testing/tableInfinityTestKit'

const mounted: Array<{ unmount: () => void }> = []

function render(rowCount = 1_000_000_000): void {
  mounted.push(mountFixture({ rowCount, jump: [rowCount / 2, 0] }))
}

const mountedRows = (): number => table().querySelectorAll('tbody tr').length
const mountedColumns = (): number => table().querySelectorAll('thead th').length

function thumb(name: 'Scroll rows' | 'Scroll columns'): HTMLElement {
  const element = scrollbar(name)!
  // happy-dom 不实现指针捕获。
  if (!vi.isMockFunction(element.setPointerCapture))
    Object.defineProperty(element, 'setPointerCapture', { value: vi.fn() })
  return element
}

function pointer(target: Element, type: string, pointerId: number, axis?: 'clientX' | 'clientY', value = 0): void {
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId, ...(axis ? { [axis]: value } : {}) }))
}

function middle(): void {
  document.querySelector<HTMLButtonElement>('button')!.click()
}

let lateBy = 0
/** 只挪时间不跑帧，像帧来得晚的页面。 */
function wait(ms: number): void {
  lateBy += ms
}

// 视口显示 10 行 32px；完整窗口每边多 4 行。
const VISIBLE_ROWS = 10
const FULL_ROWS = 14
const FULL_ROWS_INSIDE = 18

describe('table Infinity thumb drags', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    lateBy = 0
    const now = Date.now.bind(Date)
    vi.spyOn(Date, 'now').mockImplementation(() => now() + lateBy)
  })
  afterEach(() => {
    for (const wrapper of mounted.splice(0))
      wrapper.unmount()
    document.body.innerHTML = ''
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('mounts only the visible rows when a drag leaves the mounted window, and keeps the column window', async () => {
    render()
    expect(mountedRows()).toBe(FULL_ROWS)
    const columns = mountedColumns()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    await frame()
    expect(Number(rows.getAttribute('aria-valuenow'))).toBeGreaterThan(1e8)
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    expect(mountedColumns()).toBe(columns)
    // Every visible row is still mounted: no blank frame.
    const value = Number(rows.getAttribute('aria-valuenow'))
    const body = [...table().querySelectorAll('tbody tr')]
    expect(body[0]!.getAttribute('aria-rowindex')).toBe(String(Math.floor(value) + 2))
    expect(Number(body[body.length - 1]!.getAttribute('aria-rowindex'))).toBe(
      Math.ceil(value + VISIBLE_ROWS) - 1 + 2,
    )
  })

  it('brings the overscan back once the thumb rests for 100 ms and 3 frames', async () => {
    render()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    await frame()
    const partial = mountedRows()
    expect(partial).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    const full = FULL_ROWS_INSIDE + (partial > VISIBLE_ROWS ? 1 : 0)
    // 3 still frames are not enough within 100 ms.
    await frame()
    await frame()
    await frame()
    expect(mountedRows()).toBe(partial)
    for (let ms = 48; ms < 100; ms += 16) {
      await frame()
    }
    expect(mountedRows()).toBe(full)
    // 100 ms are not enough within fewer than 3 frames.
    pointer(rows, 'pointermove', 1, 'clientY', 74)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    wait(200)
    await frame()
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    await frame()
    expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS_INSIDE)
  })

  it('keeps the visible-only window while a slow page keeps moving the thumb', async () => {
    render()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    for (let step = 1; step <= 6; step++) {
      pointer(rows, 'pointermove', 1, 'clientY', step * 23)
      // Frames come 150 ms apart, after each move.
      wait(134)
      await frame()
      expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    }
  })

  it('brings the overscan back on the frame after the thumb loses capture', async () => {
    // Browsers fire lostpointercapture after a release and after a cancel.
    render()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    pointer(rows, 'lostpointercapture', 1)
    await frame()
    expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS)
  })

  it('brings the overscan back when the pointer moves but the thumb stays at the end', async () => {
    render()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 10_000)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    // The pointer keeps moving past the end of the track; the thumb does not.
    for (let step = 1; step <= 8; step++) {
      pointer(rows, 'pointermove', 1, 'clientY', 10_000 + step * 10)
      await frame()
    }
    expect(mountedRows()).toBe(FULL_ROWS)
  })

  it('rests each thumb on its own clock while the other thumb keeps moving', async () => {
    render()
    const rows = thumb('Scroll rows')
    const columns = thumb('Scroll columns')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    pointer(columns, 'pointerdown', 2, 'clientX', 0)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    // The column thumb keeps jumping each frame; the row thumb rests.
    for (let step = 1; step <= 8; step++) {
      pointer(columns, 'pointermove', 2, 'clientX', step * 61)
      await frame()
    }
    expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS_INSIDE)
    expect(mountedColumns()).toBeLessThanOrEqual(5)
  })

  it('brings the row overscan back on release while the column thumb keeps moving', async () => {
    render()
    const rows = thumb('Scroll rows')
    const columns = thumb('Scroll columns')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(columns, 'pointerdown', 2, 'clientX', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    pointer(rows, 'lostpointercapture', 1)
    pointer(columns, 'pointermove', 2, 'clientX', 61)
    await frame()
    pointer(columns, 'pointermove', 2, 'clientX', 122)
    await frame()
    expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS_INSIDE)
  })

  it('mounts the full row window for a wheel move after a jump while the thumb is held', async () => {
    render()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    // One pixel keeps every visible row inside the visible-only window.
    wheel(viewport(), { deltaY: 1 })
    await frame()
    expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS_INSIDE)
  })

  it('keeps the visible-only rows when a horizontal wheel move arrives in the jump frame', async () => {
    render()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    wheel(viewport(), { deltaX: 20 })
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
  })

  it('mounts only the visible rows on a row-thumb jump while the column thumb is also held', async () => {
    render()
    const columns = thumb('Scroll columns')
    const rows = thumb('Scroll rows')
    const before = mountedColumns()
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(columns, 'pointerdown', 2, 'clientX', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 37)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    expect(mountedColumns()).toBe(before)
  })

  it('mounts only the visible columns on a column drag, and keeps the row window', async () => {
    render()
    const rows = mountedRows()
    const columns = thumb('Scroll columns')
    const before = mountedColumns()
    pointer(columns, 'pointerdown', 2, 'clientX', 0)
    pointer(columns, 'pointermove', 2, 'clientX', 61)
    await frame()
    expect(mountedColumns()).toBeLessThan(before)
    expect(mountedColumns()).toBeLessThanOrEqual(5)
    expect(mountedRows()).toBe(rows)
  })

  it('mounts the full window for a small drag move right after a jump', async () => {
    render(150)
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    pointer(rows, 'pointermove', 1, 'clientY', 60)
    await frame()
    expect(mountedRows()).toBeLessThanOrEqual(VISIBLE_ROWS + 1)
    pointer(rows, 'pointermove', 1, 'clientY', 61)
    await frame()
    expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS_INSIDE)
  })

  it('mounts the full window for a drag move that overlaps the mounted window', async () => {
    render(60)
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    // About 3.6 rows a move: the next window shares rows with the mounted one.
    for (let step = 1; step <= 4; step++) {
      pointer(rows, 'pointermove', 1, 'clientY', step * 19)
      await frame()
      expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS)
    }
  })

  it('keeps the full window for keyboard, wheel and jumps while a thumb is held still', async () => {
    render()
    const rows = thumb('Scroll rows')
    pointer(rows, 'pointerdown', 1, 'clientY', 0)
    middle()
    await frame()
    expect(mountedRows()).toBe(FULL_ROWS_INSIDE)
    key(rows, 'End')
    await frame()
    expect(mountedRows()).toBe(FULL_ROWS)
    wheel(viewport(), { deltaY: -1e6 })
    await frame()
    expect(mountedRows()).toBe(FULL_ROWS_INSIDE)
  })

  it('keeps the full window for wheel, keyboard, track press and jumps', async () => {
    render()
    const rows = thumb('Scroll rows')
    middle()
    await frame()
    expect(mountedRows()).toBe(FULL_ROWS_INSIDE)
    key(rows, 'End')
    await frame()
    expect(mountedRows()).toBe(FULL_ROWS)
    wheel(viewport(), { deltaY: -1e6 })
    await frame()
    expect(mountedRows()).toBe(FULL_ROWS_INSIDE)
    const track = rows.parentElement!
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 12, 320),
    )
    pointer(track, 'pointerdown', 3, 'clientY', 100)
    await frame()
    expect(mountedRows()).toBeGreaterThanOrEqual(FULL_ROWS)
  })
})
