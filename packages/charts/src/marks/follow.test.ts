import type { FollowedSeries } from './follow.js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountChart } from '../../test-support/chart.js'
import { deriveLegendItems } from '../legend.js'
import { band } from './band.js'
import { bar } from './bar.js'
import { errorBar } from './errorBar.js'
import { follow } from './follow.js'
import { line } from './line.js'

const FORECAST = [
  { m: 'A', v: 4, hi: 6, lo: 2 },
  { m: 'B', v: 7, hi: 9, lo: 5 },
  { m: 'C', v: 5, hi: 7, lo: 3 },
]

const GROUPED = [
  { m: 'A', control: 4, test: 6, cHi: 5, cLo: 3, tHi: 7, tLo: 5 },
  { m: 'B', control: 7, test: 5, cHi: 8, cLo: 6, tHi: 6, tLo: 4 },
]

function bandFill(plot: SVGGElement): string | null {
  return plot.querySelector('path[fill-opacity]')!.getAttribute('fill')
}

/** 每根须线竖线的 x（每根须线三条 line，第一条是竖线）。 */
function stemXs(plot: SVGGElement, groupIndex: number): number[] {
  const group = [...plot.children][groupIndex]
  return [...group.querySelectorAll(':scope > g > g')].map(whisker => Number(whisker.querySelector('line')!.getAttribute('x1')))
}

/** 柱子路径的水平中心。 */
function barCenters(plot: SVGGElement, groupIndex: number): number[] {
  const group = [...plot.children][groupIndex]
  return [...group.querySelectorAll('path')].map((path) => {
    const xs = [...path.getAttribute('d')!.matchAll(/[MHQ ](-?[\d.]+)/g)].map(match => Number(match[1]))
    return (Math.min(...xs) + Math.max(...xs)) / 2
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('band follow(line)', () => {
  it('paints with the explicit color of the line it follows', () => {
    const forecast = line('v', { color: '#123456' })
    const { plot } = mountChart({ series: [band({ series: follow(forecast), upper: 'hi', lower: 'lo' }), forecast], data: FORECAST, xKey: 'm' })
    expect(bandFill(plot)).toBe('#123456')
  })

  it('paints with the palette color the line takes, and takes no palette slot or legend item itself', () => {
    const forecast = line('v')
    const other = line('hi')
    const shaded = band({ series: follow(forecast), upper: 'hi', lower: 'lo' })
    const series = [shaded, forecast, other]
    const { plot } = mountChart({ series, data: FORECAST, xKey: 'm' })
    expect(forecast._resolvedColor).toBeTruthy()
    expect(bandFill(plot)).toBe(forecast._resolvedColor)
    expect(shaded._resolvedColor).toBeUndefined()
    expect(deriveLegendItems(series)).toHaveLength(2)
  })

  it('keeps the link on a spread copy of the band', () => {
    const forecast = line('v', { color: '#abcdef' })
    const copy = { ...band({ series: follow(forecast), upper: 'hi', lower: 'lo' }) }
    const { plot } = mountChart({ series: [copy, forecast], data: FORECAST, xKey: 'm' })
    expect(bandFill(plot)).toBe('#abcdef')
  })

  it('paints the fallback color and warns once per mount when its line is not in series', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const absent = line('v', { color: '#123456' })
    const { plot, wrapper } = mountChart({ series: [band({ series: follow(absent), upper: 'hi', lower: 'lo' }), line('v')], data: FORECAST, xKey: 'm' })
    expect(bandFill(plot)).toBe('var(--color-accent)')
    const messages = () => warn.mock.calls.filter(call => String(call[0]).includes('A band follows a series that is not a line'))
    expect(messages()).toHaveLength(1)
    return wrapper.setProps({ height: 320 }).then(() => {
      expect(messages()).toHaveLength(1)
    })
  })

  it('treats a followed series of another type as broken', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const notALine = bar('v', { color: '#123456' })
    const { plot } = mountChart({ series: [notALine, band({ series: follow(notALine), upper: 'hi', lower: 'lo' })], data: FORECAST, xKey: 'm' })
    expect(bandFill(plot)).toBe('var(--color-accent)')
  })

  it('warns and ignores color when series is not a follow() handle', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const options = { upper: 'hi', lower: 'lo', series: {} as FollowedSeries }
    const { plot } = mountChart({ series: [band(options), line('v')], data: FORECAST, xKey: 'm' })
    expect(bandFill(plot)).toBe('var(--color-accent)')
    expect(warn.mock.calls.some(call => String(call[0]).includes('series takes follow(line)'))).toBe(true)
  })

  it('keeps a standalone band on its own color', () => {
    const { plot } = mountChart({ series: [band({ upper: 'hi', lower: 'lo', color: '#0f0' }), line('v')], data: FORECAST, xKey: 'm' })
    expect(bandFill(plot)).toBe('#0f0')
  })
})

describe('errorBar follow(bar)', () => {
  it('draws each whisker on its own bar in a group', () => {
    const control = bar('control', { group: 'variant' })
    const test = bar('test', { group: 'variant' })
    const { plot } = mountChart({
      series: [
        control,
        test,
        errorBar({ series: follow(control), high: 'cHi', low: 'cLo' }),
        errorBar({ series: follow(test), high: 'tHi', low: 'tLo' }),
      ],
      data: GROUPED,
      xKey: 'm',
    })
    const controlCenters = barCenters(plot, 0)
    const testCenters = barCenters(plot, 1)
    stemXs(plot, 2).forEach((x, i) => expect(x).toBeCloseTo(controlCenters[i], 3))
    stemXs(plot, 3).forEach((x, i) => expect(x).toBeCloseTo(testCenters[i], 3))
    expect(controlCenters[0]).not.toBeCloseTo(testCenters[0], 0)
  })

  it('keeps the category center without a link', () => {
    const control = bar('control', { group: 'variant' })
    const test = bar('test', { group: 'variant' })
    const { plot } = mountChart({
      series: [control, test, errorBar({ high: 'cHi', low: 'cLo' })],
      data: GROUPED,
      xKey: 'm',
    })
    const [left] = barCenters(plot, 0)
    const [right] = barCenters(plot, 1)
    expect(stemXs(plot, 2)[0]).toBeCloseTo((left + right) / 2, 0)
  })

  it('keeps its own x and warns once when its bar is not in series', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const control = bar('control', { group: 'variant' })
    const absent = bar('test', { group: 'variant' })
    const { plot } = mountChart({
      series: [control, bar('test', { group: 'variant' }), errorBar({ series: follow(absent), high: 'tHi', low: 'tLo' })],
      data: GROUPED,
      xKey: 'm',
    })
    const [left] = barCenters(plot, 0)
    const [right] = barCenters(plot, 1)
    expect(stemXs(plot, 2)[0]).toBeCloseTo((left + right) / 2, 0)
    expect(warn.mock.calls.filter(call => String(call[0]).includes('An error bar follows a series that is not a bar'))).toHaveLength(1)
  })

  it('keeps its color, caps and bounds', () => {
    const control = bar('control')
    const { plot } = mountChart({
      series: [control, errorBar({ series: follow(control), high: 'cHi', low: 'cLo', color: '#f00', capWidth: 10 })],
      data: GROUPED,
      xKey: 'm',
    })
    const whisker = [...plot.children][1].querySelector(':scope > g > g')!
    const [stem, cap] = [...whisker.querySelectorAll('line')]
    expect(stem.getAttribute('stroke')).toBe('#f00')
    expect(Number(cap.getAttribute('x2')) - Number(cap.getAttribute('x1'))).toBe(10)
    expect(Number(stem.getAttribute('y1'))).toBeLessThan(Number(stem.getAttribute('y2')))
  })
})
