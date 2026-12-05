import { describe, expect, it } from 'vitest'
import { mountChart } from '../../test-support/chart.js'
import { deriveLegendItems } from '../legend.js'
import { deriveTooltipSeriesValues } from '../tooltip.js'
import { isUtilityMarkType } from '../types.js'
import { dot } from './dot.js'
import { line } from './line.js'
import { trendLine } from './trendLine.js'

const DATA = [
  { x: 0, v: 3, trend: 2 },
  { x: 5, v: 7, trend: null },
  { x: 10, v: 4, trend: 6 },
]

function trendPath(plot: SVGGElement): SVGPathElement | null {
  return plot.querySelector('path[stroke-dasharray]')
}

describe('trendLine', () => {
  it('draws a dashed secondary-text path that joins across a missing row', () => {
    const { plot } = mountChart({ series: [dot('v'), trendLine('trend')], data: DATA, xKey: 'x' })
    const path = trendPath(plot)!
    expect(path).not.toBeNull()
    expect(path.getAttribute('stroke-dasharray')).toBe('6 3')
    expect(path.getAttribute('stroke')).toBe('var(--astryx-color-text-secondary)')
    expect(path.getAttribute('stroke-width')).toBe('1.5')
    // 缺的那一行被连过去：路径只有一个起点，没有断开。
    expect(path.getAttribute('d')!.match(/M/g)).toHaveLength(1)
  })

  it('honors color, curve, stroke width and dash pattern', () => {
    const { plot } = mountChart({
      series: [line('v'), trendLine('trend', { color: '#f00', curve: 'step', strokeWidth: 3, strokeDasharray: '2 2' })],
      data: DATA,
      xKey: 'x',
    })
    const path = plot.querySelector('path[stroke-dasharray="2 2"]')!
    expect(path.getAttribute('stroke')).toBe('#f00')
    expect(path.getAttribute('stroke-width')).toBe('3')
    // 阶梯曲线只有横竖线段。
    expect(path.getAttribute('d')).toMatch(/[HVL]/)
  })

  it('puts a label badge at the last visible point and keeps it inside the plot', () => {
    const { plot } = mountChart({ series: [dot('v'), trendLine('trend', { label: 'Trend' })], data: DATA, xKey: 'x' })
    const badge = plot.querySelector('g[transform]')!
    expect(badge.textContent).toBe('Trend')
    const [, tx] = /translate\(([^,]+),/.exec(badge.getAttribute('transform')!)!
    const width = Number(badge.querySelector('rect')!.getAttribute('width'))
    expect(Number(tx) + width).toBeLessThanOrEqual(528 - 2)
  })

  it('draws nothing and no badge for a single finite point', () => {
    const single = [{ x: 0, v: 1, trend: 1 }, { x: 1, v: 2, trend: null }]
    const { plot } = mountChart({ series: [dot('v'), trendLine('trend', { label: 'T' })], data: single, xKey: 'x' })
    expect(plot.textContent).not.toContain('T')
  })

  it('leaves the badge out when the plot is too narrow for it', () => {
    const { plot } = mountChart({
      series: [dot('v'), trendLine('trend', { label: 'A very long trend label' })],
      data: DATA,
      xKey: 'x',
      width: 150,
    })
    expect(trendPath(plot)).not.toBeNull()
    expect(plot.querySelector('rect[rx="3"]')).toBeNull()
  })

  it('is a utility mark: no tooltip row, legend item, palette slot or table column', () => {
    const trend = trendLine('trend', { label: 'Trend' })
    expect(isUtilityMarkType(trend.type)).toBe(true)
    const series = [dot('v'), trend]
    const { container } = mountChart({ series, data: DATA, xKey: 'x' })
    expect(trend._resolvedColor).toBeUndefined()
    expect(deriveLegendItems(series).map(item => item.label)).toEqual(['v'])
    expect(deriveTooltipSeriesValues(series, DATA[0], new Set(series.map(s => s._uid!))).map(row => row.key)).toEqual(['v'])
    const headers = [...container.querySelectorAll('thead th')].map(th => th.textContent?.trim())
    expect(headers).toEqual(['x', 'v'])
  })

  it('takes part in the automatic y domain', () => {
    const tall = [{ x: 0, v: 1, trend: 100 }, { x: 1, v: 2, trend: 100 }]
    const { plot } = mountChart({ series: [dot('v'), trendLine('trend')], data: tall, xKey: 'x' })
    const d = trendPath(plot)!.getAttribute('d')!
    // y=100 是数据最大值，应该落在绘图区顶部附近，而不是被裁到外面。
    const y = Number(/M[^,]+,([^L]+)/.exec(d)![1])
    expect(y).toBeGreaterThanOrEqual(0)
    expect(y).toBeLessThan(30)
  })
})
