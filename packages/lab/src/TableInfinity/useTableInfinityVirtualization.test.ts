import { mount } from '@vue/test-utils'
/**
 * @file useTableInfinityVirtualization.test.ts
 * @input vitest（happy-dom）、core Table 和测试挂载件
 * @output 证明两轴窗口有界、一帧内换掉两个区间、滚轮按逻辑位置移动、方向继承与覆盖、
 *   滚动条点轨道和拖滑块、键盘到终点、格子预算
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import {
  body,
  cellText,
  frame,
  key,
  mountFixture,
  scrollbar,
  settle,
  table,
  viewport,
  wheel,
} from './testing/tableInfinityTestKit'
import { useTableInfinityVirtualization } from './useTableInfinityVirtualization'

const mounted: Array<{ unmount: () => void }> = []

function track<T extends { unmount: () => void }>(wrapper: T): T {
  mounted.push(wrapper)
  return wrapper
}

function verifyCell(row: number, column: number): void {
  const cell = cellText(`R${row} C${column}`)
  expect(cell?.getAttribute('aria-colindex')).toBe(String(column))
  expect(cell?.parentElement?.getAttribute('aria-rowindex')).toBe(String(row + 1))
}

function jump(): void {
  document.querySelector<HTMLButtonElement>('button')!.click()
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('table Infinity window', () => {
  it('mounts a bounded native table and replaces both ranges in one frame', async () => {
    track(mountFixture())
    expect(table().getAttribute('aria-rowcount')).toBe('1000000001')
    expect(table().getAttribute('aria-colcount')).toBe('1000000')
    verifyCell(1, 1)
    jump()
    await frame()
    verifyCell(500_000_001, 500_001)
    expect(table().querySelectorAll('tbody td').length).toBeLessThanOrEqual(247)

    const anchor = cellText('R500000001 C500001')
    expect(wheel(viewport(), { deltaX: 1.25, deltaY: 2.5 })).toBe(false)
    await frame()
    expect(cellText('R500000001 C500001')).toBe(anchor)
    expect(table().style.translate).toBe('-449.25px 0px')
    expect(body().style.translate).toBe('0px -130.5px')
    expect(wheel(viewport(), { deltaX: 800, deltaY: 600, ctrlKey: true })).toBe(true)
    await frame()
    expect(table().style.translate).toBe('-449.25px 0px')
    wheel(viewport(), { deltaX: 1_120, deltaY: 640 })
    await frame()
    verifyCell(500_000_021, 500_011)
  })

  it('names the table and its viewport, and marks the header row as the first row', () => {
    track(mountFixture())
    expect(viewport().getAttribute('role')).toBe('group')
    expect(table().getAttribute('aria-label')).toBe('Archive')
    expect(table().querySelector('thead tr')!.getAttribute('aria-rowindex')).toBe('1')
    expect(scrollbar('Scroll rows')!.getAttribute('aria-controls')).toBe(viewport().id)
  })

  it('inherits the document direction unless an explicit direction is supplied', async () => {
    const wrapper = track(mountFixture({}, { 'dir': 'rtl', 'aria-label': 'RTL host' }))
    const host = document.querySelector('[aria-label="RTL host"]')
    expect(viewport().closest('[dir]')).toBe(host)
    await wrapper.setProps({ options: { direction: 'ltr' } })
    expect(viewport().closest('[dir]')).not.toBe(host)
    expect(viewport().closest('[dir]')?.getAttribute('dir')).toBe('ltr')
  })

  it('uses the new direction after the host changes without remounting', async () => {
    const computedStyle = window.getComputedStyle.bind(window)
    // 测试环境不算继承来的 direction。
    vi.spyOn(window, 'getComputedStyle').mockImplementation((node, pseudo) => {
      const style = computedStyle(node, pseudo)
      const isRtl = (node as Element).closest('[dir]')?.getAttribute('dir') === 'rtl'
      return new Proxy(style, {
        get: (target, property) => (property === 'direction' ? (isRtl ? 'rtl' : 'ltr') : Reflect.get(target, property)),
      })
    })
    const wrapper = track(mountFixture({}, { dir: 'ltr' }))
    const bar = scrollbar('Scroll columns')!
    await wrapper.setProps({ host: { dir: 'rtl' } })
    await settle()
    expect(scrollbar('Scroll columns')).toBe(bar)
    key(bar, 'ArrowLeft')
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe('1')
    wheel(viewport(), { deltaX: -112 })
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe('2')
    expect(table().style.translate).toBe('224px 0px')
  })

  it.each([
    { label: 'Scroll rows', trackPoint: { clientY: 260 }, start: { clientY: 270 }, end: { clientY: -50 }, translation: '0px -128px' },
    { label: 'Scroll columns', trackPoint: { clientX: 224 }, start: { clientX: 200 }, end: { clientX: 648 }, translation: '448px 0px' },
  ])('moves $label by track press and thumb drag in RTL', async ({ label, trackPoint, start, end, translation }) => {
    track(mountFixture({ direction: 'rtl', rowCount: 18, columnCount: 12 }))
    const thumb = scrollbar(label)!
    const trackElement = thumb.parentElement!
    const layer = label === 'Scroll rows' ? body() : table()
    vi.spyOn(trackElement, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 100, 448, 320))
    const capture = vi.fn()
    Object.defineProperty(thumb, 'setPointerCapture', { value: capture })

    trackElement.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, ...trackPoint }))
    await frame()
    expect(thumb.getAttribute('aria-valuenow')).toBe('4')
    expect(layer.style.translate).toBe(translation)

    thumb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 2, ...start }))
    expect(capture).toHaveBeenCalledWith(2)
    thumb.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 2, ...end }))
    thumb.dispatchEvent(new PointerEvent('lostpointercapture', { bubbles: true, pointerId: 2 }))
    await frame()
    expect(thumb.getAttribute('aria-valuenow')).toBe('0')
    expect(layer.style.translate).toBe('0px 0px')
    expect(document.activeElement).toBe(thumb)
  })

  it('rejects a viewport whose largest window exceeds the mounted cell budget', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const Wide = defineComponent({
      setup() {
        useTableInfinityVirtualization({
          rowCount: 1_000_000_000,
          columnCount: 1_000_000,
          rowHeight: 16,
          columnWidth: 24,
          viewportHeight: 2_160,
          viewportWidth: 3_840,
          headerHeight: 36,
          viewportLabel: 'Table viewport',
          rowScrollbarLabel: 'Scroll rows',
          columnScrollbarLabel: 'Scroll columns',
          getRow: index => ({ id: index }),
          getColumn: index => ({ key: String(index) }),
        })
        return () => h('div')
      },
    })
    expect(() => mount(Wide)).toThrow('Table Infinity viewport exceeds the mounted cell budget.')
  })

  it('rejects a header height that is not a positive whole pixel', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mountFixture({ headerHeight: 0 })).toThrow('Table Infinity requires a positive whole-pixel header height.')
  })

  it('announces the full range of a partially overflowing row', async () => {
    track(mountFixture({ rowCount: 10, viewportHeight: 310 }))
    const bar = scrollbar('Scroll rows')!
    expect(bar.getAttribute('aria-valuemin')).toBe('0')
    expect(Number(bar.getAttribute('aria-valuemax'))).toBeGreaterThan(0)
    expect(bar.getAttribute('aria-valuenow')).toBe('0')
    key(bar, 'End')
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe(bar.getAttribute('aria-valuemax'))
  })

  it('moves the inline scrollbar logically in RTL and keeps axes independent', async () => {
    track(mountFixture({ direction: 'rtl' }))
    const bar = scrollbar('Scroll columns')!
    key(bar, 'ArrowLeft')
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe('1')
    expect(table().style.translate).toBe('112px 0px')
    expect(scrollbar('Scroll rows')!.getAttribute('aria-valuenow')).toBe('0')
  })

  it('pages, steps and returns home with the keyboard', async () => {
    track(mountFixture())
    const bar = scrollbar('Scroll rows')!
    key(bar, 'PageDown')
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe('10')
    key(bar, 'ArrowDown')
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe('11')
    key(bar, 'ArrowUp')
    key(bar, 'PageUp')
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe('0')
    key(bar, 'End')
    await frame()
    key(bar, 'Home')
    await frame()
    expect(bar.getAttribute('aria-valuenow')).toBe('0')
  })

  it('leaves no scrollbar on an axis that fits', () => {
    track(mountFixture({ rowCount: 5, columnCount: 2 }))
    expect(scrollbar('Scroll rows')).toBeNull()
    expect(scrollbar('Scroll columns')).toBeNull()
    expect(wheel(viewport(), { deltaY: 100 })).toBe(true)
  })
})

describe('table Infinity touch and pen pan', () => {
  function readOffset(): { block: number, inline: number } {
    const matchY = body().style.translate.match(/(-?[\d.]+)px\)$|0px\s+(-?[\d.]+)px/)
    const matchX = table().style.translate.match(/^(-?[\d.]+)px/)
    return {
      block: Number(matchY?.[2] ?? matchY?.[1] ?? 0),
      inline: Number(matchX?.[1] ?? 0),
    }
  }

  function pointer(type: string, target: Element, pointerType: string, x: number, y: number, pointerId = 1): void {
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.assign(event, { pointerId, pointerType, clientX: x, clientY: y, button: 0, isPrimary: true })
    target.dispatchEvent(event)
  }

  it.each(['ltr', 'rtl'] as const)('pans both axes with a finger drag in %s', async (direction) => {
    track(mountFixture({ direction }))
    const target = viewport()
    const forward = direction === 'rtl' ? -1 : 1
    pointer('pointerdown', target, 'touch', 300, 300)
    pointer('pointermove', target, 'touch', 300 - 20 * forward, 280)
    await frame()
    const begun = readOffset()
    pointer('pointermove', target, 'touch', 300 - 40 * forward, 250)
    await frame()
    const moved = readOffset()
    expect(moved.block - begun.block).toBe(-30)
    expect(moved.inline - begun.inline).toBe(-20 * forward)
    pointer('pointerup', target, 'touch', 300 - 40 * forward, 250)
  })

  it('pans again after a finger lifts outside the table', async () => {
    track(mountFixture())
    const target = viewport()
    pointer('pointerdown', target, 'touch', 300, 300)
    pointer('pointermove', target, 'touch', 300, 200)
    pointer('pointermove', document.body, 'touch', 300, 20)
    pointer('pointerup', document.body, 'touch', 300, 20)
    await frame()
    const afterFirst = readOffset()
    pointer('pointerdown', target, 'touch', 300, 300, 2)
    pointer('pointermove', target, 'touch', 300, 280, 2)
    await frame()
    const begun = readOffset()
    pointer('pointermove', target, 'touch', 300, 250, 2)
    await frame()
    expect(afterFirst.block).not.toBe(0)
    expect(readOffset().block - begun.block).toBe(-30)
    pointer('pointerup', target, 'touch', 300, 250, 2)
  })

  it('pans for a pen drag and ignores a mouse drag', async () => {
    track(mountFixture())
    const target = viewport()
    pointer('pointerdown', target, 'mouse', 300, 300)
    pointer('pointermove', target, 'mouse', 300, 200)
    pointer('pointerup', target, 'mouse', 300, 200)
    await frame()
    expect(readOffset().block).toBe(0)

    pointer('pointerdown', target, 'pen', 300, 300, 2)
    pointer('pointermove', target, 'pen', 300, 280, 2)
    await frame()
    const begun = readOffset()
    pointer('pointermove', target, 'pen', 300, 250, 2)
    await frame()
    expect(readOffset().block - begun.block).toBe(-30)
    pointer('pointerup', target, 'pen', 300, 250, 2)
  })
})
