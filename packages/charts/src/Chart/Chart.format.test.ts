import type { Component } from 'vue'
import type { ChartValueFormat } from '../types.js'
import { InternationalizationProvider } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { compactNumber, currency, fullNumber, percent } from '../formatters.js'
import { area } from '../marks/area.js'
import { bar } from '../marks/bar.js'
import { candlestick } from '../marks/candlestick.js'
import { dot } from '../marks/dot.js'
import { line } from '../marks/line.js'
import Chart from './Chart.vue'

/** 隐藏数据表里的值文字：每列用第一个读它的主系列的格式，行头用 `formatXValue`。 */

function tableCells(root: Element): string[][] {
  return [...root.querySelectorAll('tbody tr')].map(row => [...row.children].map(cell => cell.textContent?.trim() ?? ''))
}

function mountChart(props: Record<string, unknown>, locale?: string) {
  const chart = () => h(Chart as Component, { width: 600, ...props })
  return mount({
    render: () => locale
      ? h(InternationalizationProvider as Component, { locale }, { default: chart })
      : chart(),
  })
}

describe('chart data table value text', () => {
  it('formats each column with its series format and each row header with formatXValue', () => {
    const percent: ChartValueFormat = value => (typeof value === 'number' ? `${value}%` : null)
    const wrapper = mountChart({
      data: [{ m: 1, rate: 12, count: 3 }, { m: 2, rate: null, count: 4 }],
      xKey: 'm',
      formatXValue: (value: unknown) => `Q${String(value)}`,
      series: [line('rate', { formatValue: percent }), bar('count')],
    })
    expect(tableCells(wrapper.element)).toEqual([
      ['Q1', '12%', '3'],
      ['Q2', 'No data', '4'],
    ])
  })

  it('passes the provider locale and calendar to every format, empty values included', () => {
    const format = vi.fn<ChartValueFormat>(() => undefined)
    const wrapper = mountChart({ data: [{ m: 'a', v: null }], xKey: 'm', series: [bar('v', { formatValue: format })] }, 'zh-CN')
    expect(format).toHaveBeenCalledWith(null, 'zh-CN', 'gregory')
    expect(tableCells(wrapper.element)).toEqual([['a', '无数据']])
  })

  it('gives a key two series share the format of the first series', () => {
    const wrapper = mountChart({
      data: [{ m: 'a', v: 5 }],
      xKey: 'm',
      series: [dot('v', { formatValue: () => 'first' }), area('v', { formatValue: () => 'second' })],
    })
    expect(tableCells(wrapper.element)).toEqual([['a', 'first']])
  })

  it('carries formatValue on every data mark', () => {
    const format: ChartValueFormat = () => 'x'
    for (const def of [bar('v', { formatValue: format }), line('v', { formatValue: format }), area('v', { formatValue: format }), dot('v', { formatValue: format }), candlestick({ open: 'o', high: 'h', low: 'l', close: 'c', formatValue: format })])
      expect(def.formatValue).toBe(format)
  })

  it('shows no data for blank strings and booleans with built-in number formatters', () => {
    const wrapper = mountChart({
      data: [
        { m: ' ', a: '', b: '  ', c: true, d: false },
        { m: 'Jan', a: 0, b: 0.5, c: '12', d: 1200 },
      ],
      xKey: 'm',
      formatXValue: compactNumber,
      series: [
        line('a', { formatValue: compactNumber }),
        line('b', { formatValue: percent }),
        line('c', { formatValue: currency('$') }),
        line('d', { formatValue: fullNumber() }),
      ],
    }, 'en-US')
    expect(tableCells(wrapper.element)).toEqual([
      ['No data', 'No data', 'No data', 'No data', 'No data'],
      ['Jan', '0', '50%', '$12', '1,200'],
    ])
  })

  it('skips dots with blank or boolean x values on a continuous x axis', () => {
    const wrapper = mountChart({
      data: [
        { x: '', y: 10 },
        { x: '   ', y: 20 },
        { x: true, y: 30 },
        { x: false, y: 40 },
        { x: 0, y: 50 },
        { x: 10, y: 60 },
      ],
      xKey: 'x',
      xDomain: [0, 10],
      series: [dot('y')],
    })
    const circles = [...wrapper.element.querySelectorAll('circle')]
    expect(circles).toHaveLength(2)
  })
})
