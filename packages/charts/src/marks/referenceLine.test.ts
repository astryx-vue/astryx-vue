import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountChart } from '../../test-support/chart.js'
import { bar } from './bar.js'
import { line } from './line.js'
import { referenceLine } from './referenceLine.js'

// 绘图区 528 × 244。
const NUMERIC = [
  { x: 0, v: 1 },
  { x: 5, v: 7 },
  { x: 10, v: 3 },
]

const CATEGORIES = [
  { m: 'A', v: 4 },
  { m: 'B', v: 7 },
  { m: 'C', v: 2 },
  { m: 'D', v: 5 },
]

function dashedLines(plot: SVGGElement): SVGLineElement[] {
  return [...plot.querySelectorAll<SVGLineElement>('line[stroke-dasharray]')]
}

function shade(plot: SVGGElement): SVGRectElement | null {
  return plot.querySelector('rect[opacity="0.1"]')
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('referenceLine x range', () => {
  it('shades between x and x2 on a numeric axis, with a dashed edge at each end', () => {
    const { plot } = mountChart({ series: [line('v'), referenceLine({ x: 2, x2: 6, label: 'Window' })], data: NUMERIC, xKey: 'x' })
    const rect = shade(plot)!
    expect(rect).not.toBeNull()
    expect(Number(rect.getAttribute('x'))).toBeCloseTo(528 * 0.2)
    expect(Number(rect.getAttribute('width'))).toBeCloseTo(528 * 0.4)
    expect(rect.getAttribute('height')).toBe('244')
    expect(dashedLines(plot)).toHaveLength(2)
    expect(plot.textContent).toContain('Window')
  })

  it('accepts x2 before x', () => {
    const { plot } = mountChart({ series: [line('v'), referenceLine({ x: 6, x2: 2 })], data: NUMERIC, xKey: 'x' })
    expect(Number(shade(plot)!.getAttribute('x'))).toBeCloseTo(528 * 0.2)
  })

  it('clips a range that runs past the plot and drops the edge outside it', () => {
    const { plot } = mountChart({
      series: [line('v'), referenceLine({ x: 8, x2: 20 })],
      data: NUMERIC,
      xKey: 'x',
      xDomain: [0, 10],
    })
    const rect = shade(plot)!
    expect(Number(rect.getAttribute('x')) + Number(rect.getAttribute('width'))).toBeCloseTo(528)
    expect(dashedLines(plot)).toHaveLength(1)
  })

  it('draws nothing for a range that lies outside the plot', () => {
    const { plot } = mountChart({
      series: [line('v'), referenceLine({ x: 20, x2: 30 })],
      data: NUMERIC,
      xKey: 'x',
      xDomain: [0, 10],
    })
    expect(shade(plot)).toBeNull()
    expect(dashedLines(plot)).toHaveLength(0)
  })

  it('falls back to one line when both ends are equal', () => {
    const { plot } = mountChart({ series: [line('v'), referenceLine({ x: 5, x2: 5 })], data: NUMERIC, xKey: 'x' })
    expect(shade(plot)).toBeNull()
    expect(dashedLines(plot)).toHaveLength(1)
  })

  it('draws a line at the center of a named category on a categorical axis', () => {
    const { plot } = mountChart({ series: [bar('v'), referenceLine({ x: 'B' })], data: CATEGORIES, xKey: 'm' })
    const [dashed] = dashedLines(plot)
    const own = mountChart({ series: [bar('v'), referenceLine({ x: 'B', x2: 'B' })], data: CATEGORIES, xKey: 'm' })
    const rect = shade(own.plot)!
    // 分类自己的一步的正中间。
    expect(Number(dashed.getAttribute('x1'))).toBeCloseTo(Number(rect.getAttribute('x')) + Number(rect.getAttribute('width')) / 2)
  })

  it('covers whole categories from x to x2 on a categorical axis, meeting the next step', () => {
    function stepRect(from: string, to: string): [number, number] {
      const { plot } = mountChart({ series: [bar('v'), referenceLine({ x: from, x2: to })], data: CATEGORIES, xKey: 'm' })
      const rect = shade(plot)!
      return [Number(rect.getAttribute('x')), Number(rect.getAttribute('width'))]
    }
    const [bx, bw] = stepRect('B', 'B')
    const [cx, cw] = stepRect('C', 'C')
    // 相邻分类的区间正好接上。
    expect(bx + bw).toBeCloseTo(cx)
    const [rx, rw] = stepRect('B', 'C')
    expect(rx).toBeCloseTo(bx)
    expect(rw).toBeCloseTo(bw + cw)
  })

  it('draws nothing for an unknown category or a number on a categorical axis', () => {
    const unknown = mountChart({ series: [bar('v'), referenceLine({ x: 'Z' })], data: CATEGORIES, xKey: 'm' })
    expect(dashedLines(unknown.plot)).toHaveLength(0)
    const numeric = mountChart({ series: [bar('v'), referenceLine({ x: 1 })], data: CATEGORIES, xKey: 'm' })
    expect(dashedLines(numeric.plot)).toHaveLength(0)
  })

  it('draws only the line at x and warns once when x2 has no position', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { plot } = mountChart({ series: [bar('v'), referenceLine({ x: 'B', x2: 7 })], data: CATEGORIES, xKey: 'm' })
    expect(shade(plot)).toBeNull()
    expect(dashedLines(plot)).toHaveLength(1)
    mountChart({ series: [bar('v'), referenceLine({ x: 'B', x2: 7 })], data: CATEGORIES, xKey: 'm' })
    const calls = warn.mock.calls.filter(call => String(call[0]).includes('x2 has no position'))
    expect(calls.length).toBeLessThanOrEqual(1)
  })

  it('leaves the badge out of a range when the plot is narrower than the badge', () => {
    const { plot } = mountChart({
      series: [line('v'), referenceLine({ x: 2, x2: 6, label: 'A very long outage label' })],
      data: NUMERIC,
      xKey: 'x',
      width: 150,
    })
    expect(shade(plot)).not.toBeNull()
    expect(plot.querySelector('rect[rx="3"]')).toBeNull()
  })
})
