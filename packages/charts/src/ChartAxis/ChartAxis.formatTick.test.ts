import type { Component } from 'vue'
import type { ChartValueFormat } from '../types.js'
import { InternationalizationProvider } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import Chart from '../Chart/Chart.vue'
import { compactNumber } from '../formatters.js'
import { bar } from '../marks/bar.js'
import { line } from '../marks/line.js'
import { ChartAxis } from './index.js'

function tickTexts(root: Element, position: string): string[] {
  const axis = root.querySelector(`[aria-label="${position} axis"]`)!
  return [...axis.querySelectorAll('text')].map(text => text.textContent?.trim() ?? '')
}

function mountAxis(data: Record<string, unknown>[], xKey: string, series: ReturnType<typeof line>[], axes: () => unknown, locale?: string, calendar?: string) {
  const chart = () => h(Chart as Component, { width: 600, data, xKey, series }, { axes })
  return mount({
    render: () => locale
      ? h(InternationalizationProvider as Component, { locale, calendar }, { default: chart })
      : chart(),
  })
}

describe('chartAxis default continuous tick text', () => {
  it('shows String(value): no digit grouping, an ASCII minus, and no trailing zeros', () => {
    const years = [{ year: 2019, v: -20000 }, { year: 2023, v: 20000 }]
    const wrapper = mountAxis(years, 'year', [line('v')], () => [h(ChartAxis, { position: 'bottom' }), h(ChartAxis, { position: 'left' })])
    const bottom = tickTexts(wrapper.element, 'bottom')
    expect(bottom).toContain('2019')
    expect(bottom.some(text => text.includes(','))).toBe(false)
    const left = tickTexts(wrapper.element, 'left')
    expect(left).toContain('-20000')
    expect(left).toContain('0')
    expect(left.some(text => text.includes('−'))).toBe(false)
  })

  it('keeps category strings on a band axis', () => {
    const wrapper = mountAxis([{ m: 'Jan', v: 1 }, { m: 'Feb', v: 2 }], 'm', [bar('v')], () => [h(ChartAxis, { position: 'bottom' })])
    expect(tickTexts(wrapper.element, 'bottom')).toEqual(['Jan', 'Feb'])
  })
})

describe('chartAxis formatTick', () => {
  it('receives the tick value, the provider locale and the resolved calendar', () => {
    const format = vi.fn<ChartValueFormat>(value => `#${String(value)}`)
    const wrapper = mountAxis([{ m: 'Jan', v: 1 }, { m: 'Feb', v: 2 }], 'm', [bar('v')], () => [h(ChartAxis, { position: 'bottom', formatTick: format })], 'de-DE', 'gregory')
    expect(tickTexts(wrapper.element, 'bottom')).toEqual(['#Jan', '#Feb'])
    expect(format).toHaveBeenCalledWith('Jan', 'de-DE', 'gregory')
  })

  it('takes a built-in formatter with no wrapper', () => {
    const data = [{ x: 0, v: 0 }, { x: 1, v: 5000 }]
    const wrapper = mountAxis(data, 'x', [line('v')], () => [h(ChartAxis, { position: 'left', formatTick: compactNumber })])
    expect(tickTexts(wrapper.element, 'left')).toContain('5K')
  })

  it('shows the default text for a null or undefined result, and truncates the returned text', () => {
    const wrapper = mountAxis([{ m: 'January', v: 1 }, { m: 'Feb', v: 2 }], 'm', [bar('v')], () => [h(ChartAxis, {
      position: 'bottom',
      truncate: 3,
      formatTick: value => (value === 'Feb' ? null : `${String(value)}!`),
    })])
    expect(tickTexts(wrapper.element, 'bottom')).toEqual(['Jan…', 'Feb'])
  })

  it('wins over the deprecated tickFormat', () => {
    const wrapper = mountAxis([{ m: 'Jan', v: 1 }], 'm', [bar('v')], () => [h(ChartAxis, {
      position: 'bottom',
      formatTick: () => 'new',
      tickFormat: () => 'old',
    })])
    expect(tickTexts(wrapper.element, 'bottom')).toEqual(['new'])
  })
})
