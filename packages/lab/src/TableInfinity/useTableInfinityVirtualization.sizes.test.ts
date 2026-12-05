/**
 * @file useTableInfinityVirtualization.sizes.test.ts
 * @input vitest（happy-dom）、core Table 和测试挂载件
 * @output 证明按下标的行高、列宽：逐项渲染、滚动、步进、拖动按逻辑项、最小值、代次、尺寸变化时保住位置、格子预算
 */
import type { FixtureOptions, Row } from './testing/tableInfinityTestKit'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { body, cellText, frame, heightOf, key, mountFixture, scrollbar, settle, table, viewport, wheel } from './testing/tableInfinityTestKit'

const mixedRows = (index: number): number => (index % 3 === 0 ? 60 : 20)
const mixedColumns = (index: number): number => 50 + (index % 4) * 25

const mounted: Array<{ unmount: () => void }> = []

function render(options: FixtureOptions) {
  const wrapper = mountFixture({ jump: [600_000_000, 500_000], ...options })
  mounted.push(wrapper)
  return {
    rerender: async (next: FixtureOptions) => {
      await wrapper.setProps({ options: { jump: [600_000_000, 500_000], ...next } })
    },
    unmount: () => wrapper.unmount(),
  }
}

const rowBar = (): HTMLElement => scrollbar('Scroll rows')!
const columnBar = (): HTMLElement => scrollbar('Scroll columns')!
const rows = (): HTMLTableRowElement[] => [...body().querySelectorAll('tr')]

function rowHeights(): string[] {
  return rows().map(row => `${row.getAttribute('aria-rowindex')}:${heightOf(row)}`)
}

function headerWidths(): string[] {
  return [...table().querySelectorAll<HTMLElement>('thead th')].map(cell => `${cell.getAttribute('aria-colindex')}:${cell.style.width}`)
}

async function jump(): Promise<void> {
  document.querySelector<HTMLButtonElement>('button')!.click()
  await frame()
}

describe('table Infinity sizes per row and per column', () => {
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

  it('renders each row at its own height and scrolls across mixed heights', async () => {
    render({ rowHeight: mixedRows })
    expect(rowHeights().slice(0, 4)).toEqual(['2:60px', '3:20px', '4:20px', '5:60px'])
    await jump()
    expect(rows()[0]!.getAttribute('aria-rowindex')).toBe('599999998')
    expect(heightOf(rows()[4]!)).toBe('60px')
    wheel(viewport(), { deltaY: 85 })
    await frame()
    // 599,999,996 到 600,000,001 行一共 200px，位置在下一行里 5px。
    expect(body().style.translate).toBe('0px -205px')
    expect(rows()[0]!.getAttribute('aria-rowindex')).toBe('599999998')
    expect(rowBar().getAttribute('aria-valuenow')).toBe('600000002.25')
  })

  it('gives each column its own width and moves across mixed widths', async () => {
    render({ columnWidth: mixedColumns })
    expect(headerWidths().slice(0, 5)).toEqual(['1:50px', '2:75px', '3:100px', '4:125px', '5:50px'])
    await jump()
    wheel(viewport(), { deltaX: 200 })
    await frame()
    // 499,996 到 499,999 列一共 350px；从 500,000 往后 200px 是 50 + 75 + 75。
    expect(table().style.translate).toBe('-550px 0px')
    expect(columnBar().getAttribute('aria-valuenow')).toBe('500002.75')
    expect(table().style.inlineSize).toBe(`${headerWidths().reduce((sum, cell) => sum + Number.parseFloat(cell.split(':')[1]!), 0)}px`)
  })

  it('mirrors per-column widths in RTL', async () => {
    render({ columnWidth: mixedColumns, direction: 'rtl' })
    wheel(viewport(), { deltaX: -80 })
    await frame()
    expect(table().style.translate).toBe('80px 0px')
    expect(columnBar().getAttribute('aria-valuenow')).toBe('1.4')
  })

  it('steps one row or column per arrow key', async () => {
    render({ rowHeight: mixedRows, columnWidth: mixedColumns })
    key(rowBar(), 'ArrowDown')
    await frame()
    expect(body().style.translate).toBe('0px -60px')
    key(rowBar(), 'ArrowDown')
    await frame()
    expect(body().style.translate).toBe('0px -80px')
    expect(rowBar().getAttribute('aria-valuenow')).toBe('2')
    key(rowBar(), 'ArrowUp')
    await frame()
    expect(body().style.translate).toBe('0px -60px')
    key(columnBar(), 'ArrowRight')
    key(columnBar(), 'ArrowRight')
    await frame()
    expect(table().style.translate).toBe('-125px 0px')
    expect(columnBar().getAttribute('aria-valuenow')).toBe('2')
  })

  it('steps from a partial offset to the next or previous row, not across several', async () => {
    render({ rowHeight: mixedRows })
    wheel(viewport(), { deltaY: 50 })
    await frame()
    // 第 0 行 60px，进去 50px；下一行只有 20px，偏移夹到 19。
    key(rowBar(), 'ArrowDown')
    await frame()
    expect(body().style.translate).toBe('0px -79px')
    expect(rowBar().getAttribute('aria-valuenow')).toBe('1.95')
    key(rowBar(), 'ArrowUp')
    await frame()
    expect(body().style.translate).toBe('0px -19px')
  })

  it('maps a thumb drag to the logical row, not to pixels', async () => {
    // 前 900 行 20px，后 100 行 180px：一半像素在最后十分之一。
    render({ rowCount: 1_000, rowHeight: index => (index < 900 ? 20 : 180) })
    const thumb = rowBar()
    Object.defineProperty(thumb, 'setPointerCapture', { value: vi.fn() })
    // 滑块 24px，行程 296px。
    thumb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientY: 0 }))
    thumb.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientY: 148 }))
    await frame()
    expect(Math.floor(Number(thumb.getAttribute('aria-valuenow')))).toBe(499)
  })

  it('counts a size below the minimum as the minimum, and rejects a minimum of 0', async () => {
    render({ rowHeight: () => 4, minimumRowHeight: 12 })
    expect(heightOf(rows()[0]!)).toBe('12px')
    wheel(viewport(), { deltaY: 12 })
    await frame()
    expect(rowBar().getAttribute('aria-valuenow')).toBe('1')
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const minimum of [0, Number.NaN, Infinity]) {
      expect(() => mountFixture({ columnWidth: () => 40, minimumColumnWidth: minimum }))
        .toThrow(`Table Infinity minimumColumnWidth must be a finite number above 0, got ${minimum}.`)
    }
  })

  it('holds a size function until the data or size generation changes', async () => {
    const { rerender } = render({ rowHeight: () => 30, sizeGeneration: Number.NaN })
    expect(heightOf(rows()[0]!)).toBe('30px')
    // 只换函数仍然沿用原来那个，NaN 算同一个代次。
    await rerender({ rowHeight: () => 50, sizeGeneration: Number.NaN })
    expect(heightOf(rows()[0]!)).toBe('30px')
    await rerender({ rowHeight: () => 50, sizeGeneration: 1 })
    expect(heightOf(rows()[0]!)).toBe('50px')
    await rerender({ rowHeight: () => 70, sizeGeneration: 1, dataGeneration: 'b' })
    expect(heightOf(rows()[0]!)).toBe('70px')
    await rerender({ rowHeight: 44, sizeGeneration: 1, dataGeneration: 'b' })
    expect(heightOf(rows()[0]!)).toBe('44px')
  })

  it('applies a new generation to a size function that keeps its identity', async () => {
    let height = 30
    let width = 90
    const rowHeight = (): number => height
    const columnWidth = (): number => width
    const { rerender } = render({ rowHeight, columnWidth, sizeGeneration: 1 })
    expect(heightOf(rows()[0]!)).toBe('30px')
    height = 50
    width = 130
    await rerender({ rowHeight, columnWidth, sizeGeneration: 2 })
    expect(heightOf(rows()[0]!)).toBe('50px')
    expect(table().querySelector<HTMLElement>('thead th')!.style.width).toBe('130px')
    height = 70
    await rerender({ rowHeight, columnWidth, sizeGeneration: 2, dataGeneration: 'b' })
    expect(heightOf(rows()[0]!)).toBe('70px')
  })

  it('shows the new rows for a new data generation with the same getRow', async () => {
    let offset = 0
    const liveRow = (index: number): Row => ({ id: index + offset })
    const { rerender } = render({ getRow: liveRow, dataGeneration: 1 })
    expect(cellText('R1 C1')).not.toBeNull()
    offset = 1_000
    await rerender({ getRow: liveRow, dataGeneration: 2 })
    await settle()
    expect(cellText('R1001 C1')).not.toBeNull()
  })

  it('reads no row or size past a smaller row count', async () => {
    let count = 1_000
    const read: number[] = []
    const sizes = (index: number): number => {
      if (index >= count)
        throw new RangeError(`no row ${index}`)
      return 32
    }
    const countedRow = (index: number): Row => {
      read.push(index)
      return { id: index }
    }
    const { rerender } = render({ rowCount: count, rowHeight: sizes, getRow: countedRow, jump: [501, 0] })
    await jump()
    count = 512
    read.length = 0
    await rerender({ rowCount: count, rowHeight: sizes, getRow: countedRow, jump: [501, 0] })
    await settle()
    expect(read.every(index => index < count)).toBe(true)
    for (const row of rows())
      expect(Number(row.getAttribute('aria-rowindex'))).toBeLessThanOrEqual(count + 1)
  })

  it('keeps the top row and its offset when the sizes change', async () => {
    const { rerender } = render({ rowHeight: () => 40 })
    await jump()
    wheel(viewport(), { deltaY: 50 })
    await frame()
    expect(rowBar().getAttribute('aria-valuenow')).toBe('600000001.25')
    await rerender({ rowHeight: () => 20, sizeGeneration: 2 })
    await settle()
    // 10px 的偏移保住了：600,000,001 行现在滚过一半。
    expect(rowBar().getAttribute('aria-valuenow')).toBe('600000001.5')
    expect(body().style.translate).toBe('0px -90px')
    expect(cellText('R600000002 C500001')).not.toBeNull()
    await rerender({ rowHeight: () => 16, sizeGeneration: 3 })
    await settle()
    expect(rowBar().getAttribute('aria-valuenow')).toBe('600000001.625')
    // 偏移超出了变矮的那一行，位置挪到下一行。
    wheel(viewport(), { deltaY: 4 })
    await frame()
    await rerender({ rowHeight: () => 30, sizeGeneration: 4 })
    await settle()
    await rerender({ rowHeight: () => 12, minimumRowHeight: 8, sizeGeneration: 5 })
    await settle()
    expect(rowBar().getAttribute('aria-valuenow')).toBe('600000002')
  })

  it('keeps a position at the end at the end when the sizes change', async () => {
    const { rerender } = render({ rowCount: 50, rowHeight: () => 30 })
    key(rowBar(), 'End')
    await frame()
    expect(rowBar().getAttribute('aria-valuenow')).toBe(rowBar().getAttribute('aria-valuemax'))
    await rerender({ rowCount: 50, rowHeight: index => (index > 45 ? 90 : 30), sizeGeneration: 'tall end' })
    await settle()
    expect(rowBar().getAttribute('aria-valuenow')).toBe(rowBar().getAttribute('aria-valuemax'))
    expect(Number(rowBar().getAttribute('aria-valuemax'))).toBeCloseTo(46 + 40 / 90)
    expect(cellText('R50 C1')).not.toBeNull()
  })

  it('raises the minimums of size functions until the largest window fits the cell budget', async () => {
    const { rerender } = render({ rowHeight: () => 40, columnWidth: () => 120, viewportHeight: 2_160, viewportWidth: 3_840 })
    const cells = (): number => table().querySelectorAll('td, th').length
    expect(cells()).toBeLessThanOrEqual(16_384)
    await rerender({ rowHeight: () => 1, columnWidth: () => 1, viewportHeight: 2_160, viewportWidth: 3_840, sizeGeneration: 'smallest' })
    await settle()
    expect(cells()).toBeLessThanOrEqual(16_384)
    expect(heightOf(rows()[0]!)).not.toBe('16px')
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mountFixture({ rowHeight: 16, columnWidth: 24, viewportHeight: 2_160, viewportWidth: 3_840 }))
      .toThrow('Table Infinity viewport exceeds the mounted cell budget.')
  }, 30_000)

  it('keeps fixed sizes on the fixed path, matching a constant size function', async () => {
    const snapshot = async (options: FixtureOptions) => {
      const { unmount } = render(options)
      await jump()
      wheel(viewport(), { deltaX: 1.25, deltaY: 2.5 })
      await frame()
      const result = {
        body: body().style.translate,
        table: table().style.translate,
        rows: rowHeights(),
        columns: headerWidths(),
        rowValue: rowBar().getAttribute('aria-valuenow'),
        columnValue: columnBar().getAttribute('aria-valuenow'),
      }
      unmount()
      mounted.pop()
      return result
    }
    const fixed = await snapshot({})
    expect(await snapshot({ rowHeight: () => 32, columnWidth: () => 112 })).toEqual(fixed)
  })
})
