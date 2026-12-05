import type { Component } from 'vue'
import type { ChartContext, ChartPointerEvent, ChartValueFormat, ResolvedPoint, SeriesDef } from '../types.js'
import { InternationalizationProvider } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { scaleBand, scaleLinear } from 'd3-scale'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick, provide, ref } from 'vue'
import { chartContextKey } from '../context.js'
import { ChartTooltip } from './index.js'

/** 提示框里的值文字：系列格式、x 格式、无数据和不读数据列的系列。 */

const DATA = [
  { month: 'Jan', sales: 3, cost: null },
  { month: null, sales: 7, cost: 2 },
]

const POINTS: ResolvedPoint[] = [
  { px: 50, py: 120, py0: 200, dataIndex: 0 },
  { px: 250, py: 40, py0: 200, dataIndex: 1 },
]

function series(key: string, overrides: Partial<SeriesDef> = {}): SeriesDef {
  return {
    type: 'line',
    key,
    dataKeys: [key],
    label: key,
    color: '#f00',
    layout: {},
    resolve: () => [],
    render: () => null,
    _uid: `0:${key}`,
    ...overrides,
  } as SeriesDef
}

function renderTooltip(defs: SeriesDef[], context: Partial<ChartContext> = {}, locale?: string, slots: Record<string, unknown> = {}) {
  const listeners: Array<(event: ChartPointerEvent) => void> = []
  const svgRef = ref<SVGSVGElement | null>(null)
  const ctx: ChartContext = {
    width: 500,
    height: 200,
    margin: { top: 24, right: 24, bottom: 32, left: 48 },
    data: DATA,
    xKey: 'month',
    xScale: scaleBand<string>().domain(['Jan', 'null']).range([0, 500]),
    yScale: scaleLinear().domain([0, 10]).range([200, 0]),
    resolved: new Map(defs.map(def => [def._uid!, POINTS])),
    onPointer: (listener) => {
      listeners.push(listener)
      return () => {
        listeners.splice(listeners.indexOf(listener), 1)
      }
    },
    registerOverlay: () => () => {},
    svgRef,
    ...context,
  }
  const Host = {
    setup() {
      provide(chartContextKey, ctx)
      return () => h('div', [
        h('svg', { ref: (element: unknown) => { svgRef.value = element as SVGSVGElement | null } }, [
          h('g', [h(ChartTooltip, { series: defs }, slots)]),
        ]),
      ])
    },
  }
  const wrapper = mount({
    render: () => locale ? h(InternationalizationProvider as Component, { locale }, { default: () => h(Host) }) : h(Host),
  })
  return {
    root: wrapper.element as HTMLElement,
    async hover(index: number) {
      for (const listener of listeners)
        listener({ x: POINTS[index]!.px, y: 100, nearest: { ...POINTS[index]!, seriesKey: defs[0]!.key }, active: false })
      for (let i = 0; i < 6; i++)
        await nextTick()
    },
  }
}

const card = (root: HTMLElement): string => root.querySelector('[role="tooltip"]')!.textContent ?? ''

describe('chartTooltip value text', () => {
  it('shows each row with its own series format and the heading with formatXValue', async () => {
    const money = vi.fn<ChartValueFormat>(value => (typeof value === 'number' ? `$${value}` : null))
    const tooltip = renderTooltip([series('sales', { formatValue: money }), series('cost')], { formatXValue: value => `Month ${String(value)}` })
    await tooltip.hover(0)
    expect(card(tooltip.root)).toContain('Month Jan')
    expect(card(tooltip.root)).toContain('sales$3')
    expect(card(tooltip.root)).toContain('costNo data')
    expect(money).toHaveBeenCalledWith(3, 'en', 'gregory')
  })

  it('reads an empty x value and a null format result as "No data", translated', async () => {
    const tooltip = renderTooltip([series('sales', { formatValue: () => null })], {}, 'zh-CN')
    await tooltip.hover(1)
    expect(card(tooltip.root)).toBe('无数据无数据')
  })

  it('shows a returned empty string as given', async () => {
    const tooltip = renderTooltip([series('sales', { formatValue: () => '' }), series('cost')])
    await tooltip.hover(1)
    expect(card(tooltip.root)).toContain('sales')
    expect(card(tooltip.root)).not.toContain('salesNo data')
  })

  it('skips a primary series that reads no data key, and keeps labels when more than one primary series draws', async () => {
    const tooltip = renderTooltip([series('sales'), series('heat', { dataKeys: [] })])
    await tooltip.hover(0)
    const text = card(tooltip.root)
    expect(text).not.toContain('undefined')
    expect(text).not.toContain('heat')
    expect(text).toBe('Jansales3')
  })

  it('keeps the bare value for one series beside a utility mark', async () => {
    const tooltip = renderTooltip([series('sales'), series('ref', { type: 'referenceLine', dataKeys: [] })])
    await tooltip.hover(0)
    expect(card(tooltip.root)).toBe('Jan3')
  })

  it('passes raw values to custom content and runs no x format for it', async () => {
    const formatX = vi.fn<ChartValueFormat>(() => 'X')
    const scope = vi.fn()
    const tooltip = renderTooltip([series('sales', { formatValue: () => 'three' })], { formatXValue: formatX }, undefined, {
      content: (props: { xValue: unknown, rows: Array<{ value: unknown, formattedValue: string }> }) => {
        scope(props.xValue, props.rows[0]?.value, props.rows[0]?.formattedValue)
        return h('span', 'custom')
      },
    })
    await tooltip.hover(0)
    expect(scope).toHaveBeenLastCalledWith('Jan', 3, 'three')
    expect(formatX).not.toHaveBeenCalled()
  })
})
