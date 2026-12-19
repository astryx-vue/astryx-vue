import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { line } from '../marks/line.js'
import Chart from './Chart.vue'

function mountChart(props: Record<string, unknown>, wrapperDir?: 'ltr' | 'rtl') {
  const chart = () => h(Chart as Component, {
    width: 400,
    data: [{ m: 'Jan', v: 10 }],
    xKey: 'm',
    series: [line('v')],
    ...props,
  })
  return mount({
    render: () => wrapperDir ? h('div', { dir: wrapperDir }, [chart()]) : chart(),
  })
}

function headerSpans(wrapper: ReturnType<typeof mountChart>): HTMLElement[] {
  return Array.from(wrapper.element.querySelectorAll('.astryx-chart__header .astryx-chart__text-direction')) as HTMLElement[]
}

describe('chart title and subtitle text direction', () => {
  it('isolates English title and subtitle to ltr inside an rtl region', () => {
    const wrapper = mountChart({
      title: 'Revenue (USD).',
      subtitle: 'Q1 summary.',
    }, 'rtl')
    const [titleSpan, subtitleSpan] = headerSpans(wrapper)
    expect(titleSpan?.getAttribute('dir')).toBe('ltr')
    expect(subtitleSpan?.getAttribute('dir')).toBe('ltr')
  })

  it('isolates Arabic and Hebrew text to rtl inside an ltr region', () => {
    const wrapper = mountChart({
      title: 'الإيرادات (دولار).',
      subtitle: 'סיכום רבעון.',
    }, 'ltr')
    const [titleSpan, subtitleSpan] = headerSpans(wrapper)
    expect(titleSpan?.getAttribute('dir')).toBe('rtl')
    expect(subtitleSpan?.getAttribute('dir')).toBe('rtl')
  })

  it('keeps direction from the script letters even when text starts with digits', () => {
    const wrapper = mountChart({
      title: '2026 تقرير سنوي.',
      subtitle: '2026 annual report.',
    }, 'ltr')
    const [titleSpan, subtitleSpan] = headerSpans(wrapper)
    expect(titleSpan?.getAttribute('dir')).toBe('rtl')
    expect(subtitleSpan?.getAttribute('dir')).toBe('ltr')
  })

  it('omits dir for mixed bidi text so it inherits the surrounding region', () => {
    const wrapper = mountChart({
      title: 'Sales مبيعات 2026',
      subtitle: 'דוח Q1',
    }, 'rtl')
    const [titleSpan, subtitleSpan] = headerSpans(wrapper)
    expect(titleSpan?.hasAttribute('dir')).toBe(false)
    expect(subtitleSpan?.hasAttribute('dir')).toBe(false)
  })

  it('evaluates title and subtitle independently inside nested dir regions', () => {
    const wrapper = mount({
      render: () => h('div', { dir: 'ltr' }, [
        h('section', { dir: 'rtl' }, [
          h(Chart as Component, {
            width: 400,
            data: [{ m: 'Jan', v: 10 }],
            xKey: 'm',
            series: [line('v')],
            title: 'Monthly growth',
            subtitle: 'نمو شهري',
          }),
        ]),
      ]),
    })
    const [titleSpan, subtitleSpan] = Array.from(wrapper.element.querySelectorAll('.astryx-chart__text-direction')) as HTMLElement[]
    expect(titleSpan?.getAttribute('dir')).toBe('ltr')
    expect(subtitleSpan?.getAttribute('dir')).toBe('rtl')
    expect(titleSpan?.textContent).toBe('Monthly growth')
    expect(subtitleSpan?.textContent).toBe('نمو شهري')
  })
})
