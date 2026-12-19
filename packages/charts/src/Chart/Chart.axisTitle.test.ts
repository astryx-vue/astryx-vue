import type { Component } from 'vue'
import { InternationalizationProvider } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { line } from '../marks/line.js'
import { AXIS_TITLE_ALLOWANCE } from './axisTitle.js'
import Chart from './Chart.vue'

function mountChart(props: Record<string, unknown>, locale?: string) {
  const chart = () => h(Chart as Component, {
    width: 400,
    height: 240,
    data: [{ m: 'Jan', v: 10 }, { m: 'Feb', v: 20 }],
    xKey: 'm',
    series: [line('v')],
    ...props,
  })
  return mount({
    render: () => locale
      ? h(InternationalizationProvider as Component, { locale }, { default: chart })
      : chart(),
  }, { attachTo: document.body })
}

function descriptionTexts(root: Element): string[] {
  const svg = root.querySelector('svg')
  const ids = svg?.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []
  return ids.map(id => root.querySelector(`[id="${id}"]`)?.textContent ?? '')
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('chart axis titles', () => {
  it('adds no title, allowance, description or target for omitted or empty axis titles', () => {
    const wrapper = mountChart({ bottomAxisTitle: '', leftAxisTitle: '' })
    const svg = wrapper.element.querySelector('svg')!
    const plotGroup = svg.querySelector(':scope > g')!
    expect(plotGroup.getAttribute('transform')).toBe('translate(48,24)')
    expect(svg.getAttribute('aria-describedby')).toBeNull()
    expect(wrapper.element.querySelectorAll('.astryx-chart__axis-title')).toHaveLength(0)
    expect(wrapper.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(0)
    wrapper.unmount()
  })

  it('reserves allowance outside base margin, centers bottom title and rotates left title', () => {
    const wrapper = mountChart({
      margin: { top: 20, right: 20, bottom: 30, left: 40 },
      bottomAxisTitle: 'Month',
      leftAxisTitle: 'Revenue',
    })
    const svg = wrapper.element.querySelector('svg')!
    const plotGroup = svg.querySelector(':scope > g')!
    expect(plotGroup.getAttribute('transform')).toBe(`translate(${40 + AXIS_TITLE_ALLOWANCE},20)`)

    const titles = Array.from(wrapper.element.querySelectorAll('.astryx-chart__axis-title')) as SVGTextElement[]
    expect(titles).toHaveLength(2)
    expect(titles[0]?.textContent).toBe('Month')
    expect(titles[0]?.getAttribute('text-anchor')).toBe('middle')
    expect(titles[1]?.textContent).toBe('Revenue')
    expect(titles[1]?.getAttribute('transform')).toContain('rotate(-90)')
    expect(titles[0]?.closest('g')?.getAttribute('aria-hidden')).toBe('true')
    // Both fit in full so no truncation targets are needed.
    expect(wrapper.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(0)
    wrapper.unmount()
  })

  it('orders accessible descriptions as subtitle, bottom axis title, left axis title', () => {
    const wrapper = mountChart({
      subtitle: 'Monthly trend',
      bottomAxisTitle: 'Month',
      leftAxisTitle: 'Revenue (USD)',
    })
    expect(descriptionTexts(wrapper.element)).toEqual([
      'Monthly trend',
      'Bottom axis: Month',
      'Left axis: Revenue (USD)',
    ])
    wrapper.unmount()
  })

  it('localizes hidden axis title descriptions in zh-CN', () => {
    const wrapper = mountChart({
      bottomAxisTitle: '月份',
      leftAxisTitle: '收入',
    }, 'zh-CN')
    expect(descriptionTexts(wrapper.element)).toEqual([
      '底部坐标轴：月份',
      '左侧坐标轴：收入',
    ])
    wrapper.unmount()
  })

  it('truncates long titles visually, keeps full screen-reader description, and omits text when ultra-narrow', () => {
    const longBottom = 'Extremely long bottom axis title that definitely overflows narrow plots'
    const longLeft = 'Extremely long left axis title that definitely overflows short plots'
    const narrow = mountChart({
      width: 160,
      height: 120,
      bottomAxisTitle: longBottom,
      leftAxisTitle: longLeft,
    })
    const drawn = [...narrow.element.querySelectorAll('.astryx-chart__axis-title')].map(el => el.textContent ?? '')
    expect(drawn).toHaveLength(2)
    expect(drawn[0]?.endsWith('…')).toBe(true)
    expect(drawn[1]?.endsWith('…')).toBe(true)
    expect(descriptionTexts(narrow.element)).toEqual([
      `Bottom axis: ${longBottom}`,
      `Left axis: ${longLeft}`,
    ])
    expect(narrow.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(2)
    narrow.unmount()

    const ultraNarrow = mountChart({
      width: 72,
      height: 80,
      margin: { top: 20, right: 20, bottom: 20, left: 40 },
      bottomAxisTitle: longBottom,
      leftAxisTitle: longLeft,
    })
    expect(ultraNarrow.element.querySelectorAll('.astryx-chart__axis-title')).toHaveLength(0)
    expect(ultraNarrow.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(0)
    expect(descriptionTexts(ultraNarrow.element)).toEqual([
      `Bottom axis: ${longBottom}`,
      `Left axis: ${longLeft}`,
    ])
    ultraNarrow.unmount()
  })

  it('updates truncation when the container resizes', async () => {
    let notifyResize: ResizeObserverCallback | undefined
    class FakeResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        notifyResize = cb
      }

      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)

    const longBottom = 'Quarterly recurring revenue breakdown by region'
    const wrapper = mountChart({
      width: 600,
      bottomAxisTitle: longBottom,
    })
    expect(wrapper.element.querySelector('.astryx-chart__axis-title')?.textContent).toBe(longBottom)
    expect(wrapper.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(0)

    notifyResize?.([{ contentRect: { width: 160 } } as ResizeObserverEntry], {} as ResizeObserver)
    await nextTick()
    expect(wrapper.element.querySelector('.astryx-chart__axis-title')?.textContent?.endsWith('…')).toBe(true)
    expect(wrapper.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(1)

    notifyResize?.([{ contentRect: { width: 640 } } as ResizeObserverEntry], {} as ResizeObserver)
    await nextTick()
    expect(wrapper.element.querySelector('.astryx-chart__axis-title')?.textContent).toBe(longBottom)
    expect(wrapper.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(0)
    wrapper.unmount()
  })

  it('reveals full title on hover and tap of the truncation target', async () => {
    vi.useFakeTimers()
    const longBottom = 'Very long bottom axis title for tooltip interaction'
    const wrapper = mountChart({
      width: 180,
      bottomAxisTitle: longBottom,
    })
    const target = wrapper.element.querySelector('.astryx-chart__axis-title-target[data-axis="bottom"]') as HTMLElement | null
    expect(target).not.toBeNull()

    // Hover reveal
    target!.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }))
    target!.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
    vi.advanceTimersByTime(250)
    await nextTick()
    const shownHover = (Array.from(document.body.querySelectorAll('.astryx-tooltip')) as HTMLElement[]).find(el => el.style.display !== 'none')
    expect(shownHover?.textContent?.trim()).toBe(longBottom)

    target!.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }))
    vi.advanceTimersByTime(200)
    await nextTick()

    // Tap reveal
    target!.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true, pointerType: 'touch' }))
    target!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 1 }))
    target!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 1 }))
    target!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    const shownTap = (Array.from(document.body.querySelectorAll('.astryx-tooltip')) as HTMLElement[]).find(el => el.style.display !== 'none')
    expect(shownTap?.textContent?.trim()).toBe(longBottom)
    wrapper.unmount()
  })

  it('renders identical axis title markup and descriptions during SSR', async () => {
    const app = createSSRApp({
      render: () => h(InternationalizationProvider as Component, { locale: 'en-US' }, {
        default: () => h(Chart as Component, {
          width: 300,
          height: 200,
          data: [{ m: 'Jan', v: 10 }],
          xKey: 'm',
          series: [line('v')],
          subtitle: 'Overview',
          bottomAxisTitle: 'Month',
          leftAxisTitle: 'Revenue',
        }),
      }),
    })
    const html = await renderToString(app)
    expect(html).toContain('astryx-chart__axis-title')
    expect(html).toContain('Bottom axis: Month')
    expect(html).toContain('Left axis: Revenue')
    expect(html).toContain('Overview')
  })

  it('does not mount axis title targets before side-legend plotWidth is measured', async () => {
    class PendingResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', PendingResizeObserver)

    const wrapper = mountChart({
      width: 400,
      height: 120,
      legend: { position: 'end' },
      leftAxisTitle: 'Extremely long left axis title waiting for plot width',
    })
    await nextTick()
    expect(wrapper.element.querySelector('svg')).toBeNull()
    expect(wrapper.element.querySelectorAll('.astryx-chart__axis-title-target')).toHaveLength(0)
    wrapper.unmount()
  })
})
