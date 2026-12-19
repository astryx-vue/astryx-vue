import type { Component } from 'vue'
import type { SeriesDef } from '../types.js'
import { InternationalizationProvider } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { byRole } from '../../test-support/a11y.js'
import Chart from '../Chart/Chart.vue'
import { bar } from '../marks/bar.js'
import { ChartAxis } from './index.js'

function flushFrames(): Promise<void> {
  return nextTick().then(() => Promise.resolve()).then(() => nextTick())
}

function mountAxisChart(
  chartProps: Record<string, unknown>,
  axes: () => unknown,
  locale = 'en-US',
) {
  return mount({
    render: () => h(InternationalizationProvider as Component, { locale }, {
      default: () => h(Chart as Component, { width: 400, height: 260, ...chartProps }, { axes }),
    }),
  }, { attachTo: document.body })
}

function sideCategorySeries(yKey: string): SeriesDef {
  return {
    type: 'bar',
    key: 'v',
    dataKeys: ['v'],
    layout: { yBandKey: yKey },
    resolve: () => [],
    render: () => null,
  }
}

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('chartAxis category label spatial fit', () => {
  it('wraps long bottom labels on word boundaries and expands bottom margin for axis titles', async () => {
    const data = [
      { category: 'North America Sales', value: 12 },
      { category: 'Western Europe Growth', value: 19 },
      { category: 'Asia Pacific Demand', value: 15 },
    ]
    const wrapper = mountAxisChart(
      { data, xKey: 'category', series: [bar('value')], width: 320, height: 260, bottomAxisTitle: 'Region' },
      () => [h(ChartAxis, { position: 'bottom' })],
    )
    await flushFrames()

    const axis = byRole('group', 'bottom axis', wrapper.element)
    const tspans = axis.querySelectorAll('tspan')
    expect(tspans.length).toBeGreaterThanOrEqual(4)

    // Axis title stays below the wrapped category labels.
    const axisMatch = axis.getAttribute('transform')?.match(/translate\(0,([\d.]+)\)/)
    const axisY = Number(axisMatch?.[1] ?? 0)
    const title = wrapper.element.querySelector('.astryx-chart__axis-title') as SVGTextElement | null
    expect(Number(title?.getAttribute('y'))).toBeGreaterThan(axisY + 24)
    wrapper.unmount()
  })

  it('respects maxLabelLines and falls back to default 2 for invalid values', async () => {
    const data = [
      { category: 'Alpha Beta Gamma Delta', value: 1 },
      { category: 'Epsilon Zeta Eta Theta', value: 2 },
      { category: 'Iota Kappa Lambda Mu', value: 3 },
    ]
    const single = mountAxisChart(
      { data, xKey: 'category', series: [bar('value')], width: 320 },
      () => [h(ChartAxis, { position: 'bottom', maxLabelLines: 1 })],
    )
    await flushFrames()
    expect(byRole('group', 'bottom axis', single.element).querySelectorAll('tspan')).toHaveLength(0)
    single.unmount()

    const invalid = mountAxisChart(
      { data, xKey: 'category', series: [bar('value')], width: 320 },
      () => [h(ChartAxis, { position: 'bottom', maxLabelLines: 0 })],
    )
    await flushFrames()
    const maxPerLabel = Math.max(
      ...[...byRole('group', 'bottom axis', invalid.element).querySelectorAll('text')]
        .map(text => text.querySelectorAll('tspan').length || 1),
    )
    expect(maxPerLabel).toBe(2)
    invalid.unmount()
  })

  it('rotates crowded bottom labels, attaches rotated hit targets, and reveals full text on hover/tap', async () => {
    vi.useFakeTimers()
    const longLabel = 'Quarter One Revenue Report'
    const data = Array.from({ length: 10 }, (_, i) => ({
      category: i === 0 ? longLabel : `Category Number ${i + 1}`,
      value: i + 1,
    }))
    const wrapper = mountAxisChart(
      { data, xKey: 'category', series: [bar('value')], width: 360, height: 280 },
      () => [h(ChartAxis, { position: 'bottom' })],
    )
    await flushFrames()

    const texts = [...byRole('group', 'bottom axis', wrapper.element).querySelectorAll('text')]
    expect(texts.some(el => (el.getAttribute('transform') ?? '').includes('rotate(-'))).toBe(true)

    const target = wrapper.element.querySelector('.astryx-chart__category-label-target') as HTMLElement | null
    expect(target).not.toBeNull()
    expect(target!.style.transform).toContain('rotate(-')
    const fullText = target!.getAttribute('data-label')!

    // Hover reveals full text.
    target!.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }))
    target!.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
    vi.advanceTimersByTime(250)
    await nextTick()
    const shownHover = (Array.from(document.body.querySelectorAll('.astryx-tooltip')) as HTMLElement[])
      .find(el => el.style.display !== 'none')
    expect(shownHover?.textContent?.trim()).toBe(fullText)

    target!.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }))
    vi.advanceTimersByTime(200)
    await nextTick()

    // Tap reveals full text.
    target!.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true, pointerType: 'touch' }))
    target!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 1 }))
    target!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 1 }))
    target!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    const shownTap = (Array.from(document.body.querySelectorAll('.astryx-tooltip')) as HTMLElement[])
      .find(el => el.style.display !== 'none')
    expect(shownTap?.textContent?.trim()).toBe(fullText)
    wrapper.unmount()
  })

  it('never rotates side category axes (left and right)', async () => {
    const data = Array.from({ length: 12 }, (_, i) => ({
      x: 'Col A',
      row: `Very Long Row Category Label ${i + 1}`,
      v: i,
    }))
    const wrapper = mountAxisChart(
      { data, xKey: 'x', series: [sideCategorySeries('row')], width: 320, height: 260 },
      () => [
        h(ChartAxis, { position: 'left' }),
        h(ChartAxis, { position: 'right' }),
      ],
    )
    await flushFrames()

    for (const side of ['left axis', 'right axis']) {
      const texts = [...byRole('group', side, wrapper.element).querySelectorAll('text')]
      expect(texts.length).toBeGreaterThan(0)
      for (const text of texts)
        expect(text.getAttribute('transform')).toBeNull()
    }
    wrapper.unmount()
  })

  it('handles CJK, Thai, long words, emoji and RTL direction safely', async () => {
    const data = [
      { category: '销售数据分析报告', value: 5 },
      { category: 'การวิเคราะห์ข้อมูล', value: 8 },
      { category: 'Supercalifragilistic', value: 3 },
      { category: '👨‍👩‍👧‍👦 Team', value: 6 },
      { category: 'تقرير المبيعات', value: 9 },
    ]
    const wrapper = mountAxisChart(
      { data, xKey: 'category', series: [bar('value')], width: 480, height: 260 },
      () => [h(ChartAxis, { position: 'bottom' })],
      'zh-CN',
    )
    await flushFrames()

    const texts = [...byRole('group', 'bottom axis', wrapper.element).querySelectorAll('text')]
    expect(texts).toHaveLength(5)
    expect(texts[4]?.getAttribute('direction')).toBe('rtl')
    expect(texts[0]?.getAttribute('direction')).toBe('ltr')
    // Emoji grapheme is never torn into a lone surrogate.
    const emojiText = texts[3]?.textContent ?? ''
    expect(emojiText).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/)
    wrapper.unmount()
  })

  it('preserves first and last labels under maxTicks and keeps continuous axes single-line', async () => {
    const catData = Array.from({ length: 8 }, (_, i) => ({ category: `Item ${i + 1}`, value: i }))
    const cat = mountAxisChart(
      { data: catData, xKey: 'category', series: [bar('value')], width: 400 },
      () => [h(ChartAxis, { position: 'bottom', maxTicks: 3 })],
    )
    await flushFrames()
    const labels = [...byRole('group', 'bottom axis', cat.element).querySelectorAll('text')].map(el => el.textContent?.trim())
    expect(labels[0]).toBe('Item 1')
    expect(labels.at(-1)).toBe('Item 8')
    expect(labels).toHaveLength(3)
    cat.unmount()

    const numData = [
      { x: 0, y: 10 },
      { x: 100, y: 50 },
    ]
    const cont = mountAxisChart(
      { data: numData, xKey: 'x', series: [bar('y')], width: 220 },
      () => [h(ChartAxis, { position: 'bottom', maxLabelLines: 3 })],
    )
    await flushFrames()
    const numAxis = byRole('group', 'bottom axis', cont.element)
    expect(numAxis.querySelectorAll('tspan')).toHaveLength(0)
    expect(cont.element.querySelectorAll('.astryx-chart__category-label-target')).toHaveLength(0)
    cont.unmount()
  })

  it('cleans up room reports and targets when a category axis unmounts', async () => {
    const showAxis = ref(true)
    const data = [
      { category: 'Long Category Name One', value: 1 },
      { category: 'Long Category Name Two', value: 2 },
      { category: 'Long Category Name Three', value: 3 },
    ]
    const wrapper = mount({
      render: () => h(InternationalizationProvider as Component, { locale: 'en-US' }, {
        default: () => h(Chart as Component, { width: 260, height: 220, data, xKey: 'category', series: [bar('value')] }, {
          axes: () => showAxis.value ? [h(ChartAxis, { position: 'bottom' })] : [],
        }),
      }),
    }, { attachTo: document.body })
    await flushFrames()
    const targetsBefore = wrapper.element.querySelectorAll('.astryx-chart__category-label-target').length
    const bottomHeightBefore = Number(wrapper.element.querySelector('clipPath rect')!.getAttribute('height'))
    expect(targetsBefore).toBeGreaterThan(0)
    // Expanded bottom margin leaves less plot height than the default 220 - 24 - 32 = 164.
    expect(bottomHeightBefore).toBeLessThan(164)

    showAxis.value = false
    await flushFrames()
    expect(wrapper.element.querySelectorAll('.astryx-chart__category-label-target')).toHaveLength(0)
    const bottomHeightAfter = Number(wrapper.element.querySelector('clipPath rect')!.getAttribute('height'))
    expect(bottomHeightAfter).toBe(164)
    wrapper.unmount()
  })

  it('renders deterministic SSR markup using the base margin without category targets before mount', async () => {
    const app = createSSRApp({
      render: () => h(InternationalizationProvider as Component, { locale: 'en-US' }, {
        default: () => h(Chart as Component, {
          width: 320,
          height: 240,
          data: [
            { category: 'North America Sales', value: 10 },
            { category: 'Western Europe Growth', value: 20 },
          ],
          xKey: 'category',
          series: [bar('value')],
        }, {
          axes: () => [h(ChartAxis, { position: 'bottom' })],
        }),
      }),
    })
    const html = await renderToString(app)
    expect(html).toContain('aria-label="bottom axis"')
    expect(html).toContain('translate(48,24)')
    expect(html).not.toContain('astryx-chart__category-label-target')
  })
})
