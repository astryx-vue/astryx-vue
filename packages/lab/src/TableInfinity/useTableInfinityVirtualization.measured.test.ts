/**
 * @file useTableInfinityVirtualization.measured.test.ts
 * @input vitest（happy-dom）、core Table、测试挂载件和可以手动报尺寸的 ResizeObserver
 * @output 证明量行高：先按估计、量到后按副本高度；副本隐藏惰性；尺寸变化时保住首行和终点；
 *   换数据代次重新量、换尺寸代次保留；滚动条随量出的长度出现和改大小；最小行高；格子预算
 */
import type { FixtureOptions } from './testing/tableInfinityTestKit'
import type { TableInfinityMeasuredRows } from './useTableInfinityMeasuredRows'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { body, cellText, frame, heightOf, key, mountFixture, scrollbar, settle, table, viewport, wheel } from './testing/tableInfinityTestKit'

class FakeResizeObserver {
  static current: FakeResizeObserver | null = null
  readonly observed = new Set<Element>()
  // 真的观察者在 observe 之后报一次，之后尺寸变了再报。
  readonly fresh = new Set<Element>()
  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.current = this
  }

  observe(element: Element): void {
    this.observed.add(element)
    this.fresh.add(element)
  }

  unobserve(element: Element): void {
    this.observed.delete(element)
    this.fresh.delete(element)
  }

  disconnect(): void {
    this.observed.clear()
    this.fresh.clear()
  }
}

const mounted: Array<{ unmount: () => void }> = []

function render(options: FixtureOptions) {
  const wrapper = mountFixture({ jump: [1_000, 0], ...options })
  mounted.push(wrapper)
  return {
    rerender: async (next: FixtureOptions) => {
      await wrapper.setProps({ options: { jump: [1_000, 0], ...next } })
    },
  }
}

const rows = (): HTMLTableRowElement[] => [...body().querySelectorAll('tr')]
/** 观察中的副本；表格自己也可能观察别的元素。 */
const observedCopies = (): number => [...FakeResizeObserver.current!.observed].filter(element => element.closest('tbody') != null).length
const rowBar = (): HTMLElement => scrollbar('Scroll rows')!
const logicalIndex = (row: Element): number => Number(row.getAttribute('aria-rowindex')) - 2
const copies = (): HTMLElement[] => [...body().querySelectorAll<HTMLElement>('td[aria-hidden="true"]')]

/** 按 `heightAt(行下标)` 报每一份观察中的副本，再跑排队的工作。`onlyFresh` 只报上次之后新观察的。 */
async function measure(heightAt: (index: number) => number, { onlyFresh = false } = {}): Promise<void> {
  const observer = FakeResizeObserver.current
  if (!observer)
    throw new Error('Nothing is observed.')
  const observed = [...(onlyFresh ? observer.fresh : observer.observed)].filter(element => element.closest('tbody') != null)
  observer.fresh.clear()
  const styles = observed.map(element => element.getAttribute('style'))
  const entries = observed.map((target) => {
    const height = heightAt(logicalIndex(target.closest('tr')!))
    return {
      target,
      borderBoxSize: [{ blockSize: height, inlineSize: 112 }],
      contentBoxSize: [{ blockSize: height, inlineSize: 112 }],
      contentRect: { height, width: 112 },
    } as unknown as ResizeObserverEntry
  })
  observer.callback(entries, observer as unknown as ResizeObserver)
  await settle()
  // 在回调里写被观察元素的样式会造成 ResizeObserver 循环。
  expect(observed.map(element => element.getAttribute('style'))).toEqual(styles)
}

async function jump(): Promise<void> {
  document.querySelector<HTMLButtonElement>('button')!.click()
  await frame()
}

describe('table Infinity measured rows', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    FakeResizeObserver.current = null
  })
  afterEach(() => {
    for (const wrapper of mounted.splice(0))
      wrapper.unmount()
    document.body.innerHTML = ''
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('starts rows at the estimate, then gives each the height its measured cell renders at', async () => {
    render({ measuredColumnIndex: 0 })
    const mountedRows = rows()
    expect(mountedRows.slice(0, 2).map(heightOf)).toEqual(['32px', '32px'])
    await measure(index => (index % 2 === 0 ? 30 : 50))
    expect(mountedRows.slice(0, 4).map(heightOf)).toEqual([
      '30px',
      '50px',
      '30px',
      '50px',
    ])
    wheel(viewport(), { deltaY: 40 })
    await frame()
    expect(rowBar().getAttribute('aria-valuenow')).toBe('1.2')
    expect(body().style.translate).toBe('0px -40px')
  })

  it('measures a hidden, inert copy of the measured column in every row', async () => {
    render({ measuredColumnIndex: 2 })
    expect(copies()).toHaveLength(rows().length)
    for (const copy of copies()) {
      expect(copy.getAttribute('aria-hidden')).toBe('true')
      expect(copy.hasAttribute('inert')).toBe(true)
      expect(copy.hasAttribute('aria-colindex')).toBe(false)
      const index = logicalIndex(copy.closest('tr')!)
      expect(copy.textContent).toContain(`R${index + 1} C3`)
    }
    const headerCells = table().querySelectorAll('thead th')
    const header = headerCells[headerCells.length - 1]
    expect(header.getAttribute('aria-hidden')).toBe('true')
    expect(table().querySelectorAll('thead th:not([aria-hidden])')).toHaveLength(
      table().querySelectorAll('thead th').length - 1,
    )
    await measure(() => 64)
    const first = rows()[0]
    expect(cellText('R1 C3')).not.toBeNull()
    // Columns scroll far away from column 3; the copy stays, so the height holds.
    wheel(viewport(), { deltaX: 300_000 })
    await frame()
    expect(copies()).toHaveLength(rows().length)
    expect(rows()[0]).toBe(first)
    expect(heightOf(first)).toBe('64px')
    expect(
      cellText('R1 C3'),
    ).toBeNull()
  })

  it('keeps the top row and its offset when rows change height, clamped when it shrinks', async () => {
    render({ measuredColumnIndex: 0 })
    await jump()
    wheel(viewport(), { deltaY: 20 })
    await frame()
    expect(rowBar().getAttribute('aria-valuenow')).toBe('1000.625')
    // Rows above the top row grow, and the top row grows: its offset stays.
    await measure(index => (index < 1_000 ? 90 : 40))
    expect(rowBar().getAttribute('aria-valuenow')).toBe('1000.5')
    // Rows 996 to 999 measure 360 px, and the top row is 20 px in.
    expect(body().style.translate).toBe('0px -380px')
    // The top row shrinks below its offset, so the position moves to the next row.
    await measure(index => (index === 1_000 ? 16 : 40))
    expect(rowBar().getAttribute('aria-valuenow')).toBe('1001')
  })

  it('keeps a position at the end at the end when the last rows measure taller', async () => {
    render({ measuredColumnIndex: 0, rowCount: 50 })
    key(rowBar(), 'End')
    await frame()
    await measure(index => (index > 45 ? 90 : 32))
    expect(rowBar().getAttribute('aria-valuenow')).toBe(
      rowBar().getAttribute('aria-valuemax'),
    )
    expect(Number(rowBar().getAttribute('aria-valuemax'))).toBeCloseTo(
      46 + 40 / 90,
    )
  })

  it('extends the window before paint when rows shrink and uncover the viewport', async () => {
    render({ measuredColumnIndex: 0 })
    const mounted = rows().length
    const observed = observedCopies()
    await measure(() => 16)
    // No frame ran: the rows that now show are mounted before the browser paints.
    expect(rows().length).toBeGreaterThan(mounted)
    // Their copies are observed on the next frame, outside this observer delivery.
    expect(observedCopies()).toBe(observed)
    await frame()
    expect(observedCopies()).toBe(rows().length)
  })

  it('floors measured heights at the minimum row height', async () => {
    render({ measuredColumnIndex: 0, minimumRowHeight: 20 })
    await measure(() => 4)
    expect(heightOf(rows()[0])).toBe('20px')
  })

  it('rewrites the row heights that React keeps, when rows stop being measured', async () => {
    const { rerender } = render({ measuredColumnIndex: 0 })
    await measure(() => 50)
    expect(rows()[0].style.blockSize).toBe('50px')
    await rerender({})
    await settle()
    expect(rows()[0].style.blockSize).toBe('')
    expect(heightOf(rows()[0])).toBe('32px')
    expect(copies()).toHaveLength(0)
  })

  it('starts over for a new data generation and keeps measurements for a new size generation', async () => {
    const { rerender } = render(
      { measuredColumnIndex: 0, dataGeneration: Number.NaN },
    )
    await measure(() => 50)
    await rerender(
      { measuredColumnIndex: 0, dataGeneration: Number.NaN, sizeGeneration: 2 },
    )
    await settle()
    expect(heightOf(rows()[0])).toBe('50px')
    await rerender(
      { measuredColumnIndex: 0, dataGeneration: 'b', sizeGeneration: 2 },
    )
    await settle()
    expect(heightOf(rows()[0])).toBe('32px')
    expect(rowBar().getAttribute('aria-valuemax')).toBe('999999990')
  })

  it('measures the mounted rows again for a new data generation or measured column', async () => {
    const { rerender } = render(
      { measuredColumnIndex: 0, dataGeneration: 'a' },
    )
    await measure(() => 20, { onlyFresh: true })
    expect(heightOf(rows()[0])).toBe('20px')
    await rerender({ measuredColumnIndex: 0, dataGeneration: 'b' })
    await settle()
    await measure(() => 44, { onlyFresh: true })
    expect(heightOf(rows()[0])).toBe('44px')
    await rerender({ measuredColumnIndex: 1, dataGeneration: 'b' })
    await settle()
    await measure(() => 64, { onlyFresh: true })
    expect(heightOf(rows()[0])).toBe('64px')
  })

  it('measures again when the data generation changes type, as Object.is tells', async () => {
    const { rerender } = render(
      { measuredColumnIndex: 0, dataGeneration: 1 },
    )
    await measure(() => 20, { onlyFresh: true })
    await rerender({ measuredColumnIndex: 0, dataGeneration: '1' })
    await settle()
    expect(heightOf(rows()[0])).toBe('32px')
    await measure(() => 44, { onlyFresh: true })
    expect(heightOf(rows()[0])).toBe('44px')
  })

  it('keeps measurements when a render with a new data generation is discarded', async () => {
    let measured: TableInfinityMeasuredRows | null = null
    const props = {
      measuredColumnIndex: 0,
      dataGeneration: 'a',
      onMeasuredRows: (value: TableInfinityMeasuredRows) => {
        measured = value
      },
    }
    const { rerender } = render({ ...props })
    await measure(() => 20, { onlyFresh: true })
    expect(heightOf(rows()[0])).toBe('20px')
    // A transition renders with 'b', suspends, and never commits.
    measured!.rowSize(32, 'b')(0)
    await rerender({ ...props })
    await settle()
    expect(heightOf(rows()[0])).toBe('20px')
    // Later measurements still reach the committed rows.
    await measure(() => 24)
    expect(heightOf(rows()[0])).toBe('24px')
  })

  it('adds the row scrollbar when measured rows outgrow the viewport', async () => {
    render(
      { measuredColumnIndex: 0, rowCount: 8, viewportHeight: 360 },
    )
    expect(
      scrollbar('Scroll rows'),
    ).toBeNull()
    await measure(() => 80)
    expect(
      scrollbar('Scroll rows')!.getAttribute('aria-valuemax'),
    ).toBe(String(8 - 360 / 80))
  })

  it('sizes the row thumb from the measured rows', async () => {
    render(
      { measuredColumnIndex: 0, rowCount: 8, viewportHeight: 360 },
    )
    await measure(() => 220)
    const thumb = scrollbar('Scroll rows')!
    // 360 px of 8 × 220 px rows: a 73.6 px thumb, not the whole 360 px track.
    expect(thumb.getAttribute('style') ?? '').toContain('73.6')
  })

  it('measures rows again where the window moves row elements without row keys', async () => {
    render({ measuredColumnIndex: 0, hasRowKeys: false })
    await measure(() => 50, { onlyFresh: true })
    const element = rows()[5]
    expect(heightOf(element)).toBe('50px')
    await jump()
    expect(rows()[5]).toBe(element)
    await measure(() => 44, { onlyFresh: true })
    expect(heightOf(element)).toBe('44px')
  })

  it('keeps the measured top row when measuring stops and starts again', async () => {
    const { rerender } = render({ measuredColumnIndex: 0 })
    await jump()
    await measure(() => 80)
    await rerender({ rowHeight: 72 })
    await settle()
    wheel(viewport(), { deltaY: 40 })
    await frame()
    expect(Number(rowBar().getAttribute('aria-valuenow'))).toBeCloseTo(
      1_000 + 40 / 72,
    )
    // Back to measured rows: row 1,000 measured 80 px, so 40 px into it still fits.
    await rerender({ measuredColumnIndex: 0 })
    await settle()
    expect(rowBar().getAttribute('aria-valuenow')).toBe('1000.5')
  })

  it('counts a copy reported at 0 px at the minimum row height', async () => {
    render({ measuredColumnIndex: 0 })
    await measure(index => (index === 1 ? 0 : 20))
    expect([...rows()].slice(0, 3).map(heightOf)).toEqual([
      '20px',
      '16px',
      '20px',
    ])
  })

  it('restores the row scrollbar maximum when rows stop being measured', async () => {
    const { rerender } = render(
      { measuredColumnIndex: 0, rowCount: 12 },
    )
    expect(rowBar().getAttribute('aria-valuemax')).toBe('2')
    await measure(() => 64)
    expect(rowBar().getAttribute('aria-valuemax')).not.toBe('2')
    await rerender({ rowCount: 12 })
    await settle()
    await frame()
    expect(rowBar().getAttribute('aria-valuemax')).toBe('2')
  })

  it('puts the geometry height back on a row element that now shows another row', async () => {
    render({ measuredColumnIndex: 0, hasRowKeys: false })
    const element = rows()[5]
    await measure(() => 50)
    expect(heightOf(element)).toBe('50px')
    await jump()
    // Without row keys, the element stays and shows an unmeasured row.
    expect(rows()[5]).toBe(element)
    expect(logicalIndex(element)).toBe(1_001)
    expect(heightOf(element)).toBe('32px')
  })

  it('keeps the mounted cells, copies included, within the cell budget after rows shrink', async () => {
    render(
      { measuredColumnIndex: 0, rowHeight: 40, viewportHeight: 2_160, viewportWidth: 3_840 },
    )
    const cells = () => table().querySelectorAll('td, th').length
    expect(cells()).toBeLessThanOrEqual(16_384)
    await measure(() => 1)
    await frame()
    expect(cells()).toBeLessThanOrEqual(16_384)
  }, 30_000)

  it('rejects a measured column index outside the columns', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const index of [-1, 1.5]) {
      expect(() => mountFixture({ measuredColumnIndex: index })).toThrow(
        `Table Infinity measured rows need a whole column index of 0 or more, got ${index}.`,
      )
    }
    expect(() => mountFixture({ measuredColumnIndex: 1_000_000 })).toThrow(
      'Table Infinity measured rows need a column index below columnCount (1000000), got 1000000.',
    )
  })
})
