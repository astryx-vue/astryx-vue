import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { readLabelMetrics, sameLabelMetrics } from './ChartAxis/labelMetrics.js'
import { useProbeMetric } from './useProbeMetric.js'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useProbeMetric', () => {
  it('keeps initial value when read returns undefined and updates when probe resolves a new value', async () => {
    let reading: number | undefined
    const read = vi.fn(() => reading)
    const equals = (a: number, b: number) => a === b
    const TestComp = defineComponent({
      setup() {
        const { value, probeRef } = useProbeMetric(10, read, equals)
        return () => h('div', { 'ref': probeRef, 'data-value': String(value.value) }, [
          h('span'),
        ])
      },
    })

    const wrapper = mount(TestComp)
    await nextTick()
    expect(wrapper.attributes('data-value')).toBe('10')

    reading = 24
    const wrapper2 = mount(TestComp)
    await nextTick()
    expect(wrapper2.attributes('data-value')).toBe('24')
    wrapper.unmount()
    wrapper2.unmount()
  })
})

describe('labelMetrics', () => {
  it('reads px gap, lineHeight, and fontSize from a two-child probe', () => {
    const probe = document.createElement('div')
    const gapChild = document.createElement('div')
    const fontChild = document.createElement('div')
    probe.append(gapChild, fontChild)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
      if (el === gapChild)
        return { width: '10px', height: '18px' } as CSSStyleDeclaration
      return { width: '13px' } as CSSStyleDeclaration
    })
    expect(readLabelMetrics(probe)).toEqual({ gap: 10, fontSize: 13, lineHeight: 18 })
    expect(sameLabelMetrics({ gap: 10, fontSize: 13, lineHeight: 18 }, { gap: 10, fontSize: 13, lineHeight: 18 })).toBe(true)
    expect(sameLabelMetrics({ gap: 10, fontSize: 13, lineHeight: 18 }, { gap: 8, fontSize: 13, lineHeight: 18 })).toBe(false)
  })

  it('returns undefined when values are missing or non-positive', () => {
    const probe = document.createElement('div')
    expect(readLabelMetrics(probe)).toBeUndefined()
    const gapChild = document.createElement('div')
    const fontChild = document.createElement('div')
    probe.append(gapChild, fontChild)
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ width: '0px', height: '16px' } as CSSStyleDeclaration)
    expect(readLabelMetrics(probe)).toBeUndefined()
  })
})
