import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { bar } from '../marks/bar.js'
import Chart from './Chart.vue'

/**
 * 图例在左右两侧时，绘图区按自己量到的宽度定尺寸。这里换掉 `ResizeObserver`，
 * 每个被观察的元素各记一个回调，由测试决定给谁报多宽。
 */
function stubObservers() {
  const watched = new Map<Element, ResizeObserverCallback>()
  vi.stubGlobal('ResizeObserver', class {
    private readonly callback: ResizeObserverCallback
    private readonly targets: Element[] = []
    constructor(callback: ResizeObserverCallback) {
      this.callback = callback
    }

    observe(element: Element): void {
      this.targets.push(element)
      watched.set(element, this.callback)
    }

    unobserve(): void {}

    disconnect(): void {
      for (const element of this.targets)
        watched.delete(element)
    }
  })
  return {
    isWatched: (element: Element) => watched.has(element),
    async report(element: Element, width: number): Promise<void> {
      watched.get(element)?.([{ target: element, contentRect: { width } } as unknown as ResizeObserverEntry], {} as ResizeObserver)
      await nextTick()
      await nextTick()
    },
  }
}

const DATA = [
  { m: 'Jan', v: 3 },
  { m: 'Feb', v: 5 },
  { m: 'Mar', v: 4 },
  { m: 'Apr', v: 6 },
]

afterEach(() => {
  vi.unstubAllGlobals()
})

function clipWidth(root: Element): number {
  return Number(root.querySelector('clipPath rect')!.getAttribute('width'))
}

describe('chart beside a start or end legend', () => {
  it.each(['start', 'end'] as const)('sizes the plot from the chart area beside a %s legend', async (position) => {
    const observers = stubObservers()
    const wrapper = mount(Chart as Component, {
      attachTo: document.body,
      props: { data: DATA, xKey: 'm', series: [bar('v')], legend: { position } },
    })
    const root = wrapper.get('.astryx-chart').element
    await observers.report(root, 358)
    const plot = wrapper.get('.astryx-chart__plot').element
    expect(observers.isWatched(plot)).toBe(true)
    // 绘图区还没报宽度：只撑住高度，不按整张图的宽度画。
    expect(wrapper.find('svg').exists()).toBe(false)
    expect((plot as HTMLElement).style.height).toBe('300px')
    await observers.report(plot, 258)
    // 258 减去左右内边距 48 + 24。
    expect(clipWidth(wrapper.element)).toBe(186)
    const lastBar = [...wrapper.findAll('g[clip-path] path')].at(-1)!.attributes('d')!
    const xs = [...lastBar.matchAll(/[MHQ ](-?[\d.]+)/g)].map(match => Number(match[1]))
    expect(Math.max(...xs)).toBeLessThanOrEqual(186)
    wrapper.unmount()
  })

  it('keeps measuring the root with a bottom legend', async () => {
    const observers = stubObservers()
    const wrapper = mount(Chart as Component, {
      attachTo: document.body,
      props: { data: DATA, xKey: 'm', series: [bar('v')], legend: true },
    })
    await observers.report(wrapper.get('.astryx-chart').element, 400)
    expect(observers.isWatched(wrapper.get('.astryx-chart__plot').element)).toBe(false)
    expect(clipWidth(wrapper.element)).toBe(328)
    wrapper.unmount()
  })

  it('drops the stored plot width when the legend moves to the bottom and back', async () => {
    const observers = stubObservers()
    const wrapper = mount(Chart as Component, {
      attachTo: document.body,
      props: { data: DATA, xKey: 'm', series: [bar('v')], legend: { position: 'end' } },
    })
    const root = wrapper.get('.astryx-chart').element
    await observers.report(root, 400)
    await observers.report(wrapper.get('.astryx-chart__plot').element, 300)
    expect(clipWidth(wrapper.element)).toBe(228)
    await wrapper.setProps({ legend: { position: 'bottom' } })
    await nextTick()
    expect(clipWidth(wrapper.element)).toBe(328)
    await wrapper.setProps({ legend: { position: 'start' } })
    await nextTick()
    // 换回侧边：等新的第一次上报，不用之前的宽度。
    expect(wrapper.find('svg').exists()).toBe(false)
    await observers.report(wrapper.get('.astryx-chart__plot').element, 320)
    expect(clipWidth(wrapper.element)).toBe(248)
    wrapper.unmount()
  })

  it('renders on the server from the width prop with a side legend', async () => {
    const { renderToString } = await import('vue/server-renderer')
    const { createSSRApp } = await import('vue')
    const html = await renderToString(createSSRApp({
      render: () => h(Chart as Component, { width: 600, data: DATA, xKey: 'm', series: [bar('v')], legend: { position: 'end' } }),
    }))
    expect(html).toContain('<svg')
  })
})
