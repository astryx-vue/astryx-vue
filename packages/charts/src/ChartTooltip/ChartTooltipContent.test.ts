import type { Component } from 'vue'
import { InternationalizationProvider } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import ChartTooltipContent from './ChartTooltipContent.vue'

function row(key: string, value: unknown) {
  return { key, label: key, value, color: 'red', type: 'bar' as const }
}

describe('chartTooltip default content', () => {
  it('reads an empty x value and an empty series value as "No data"', () => {
    const single = mount(ChartTooltipContent, { props: { xValue: undefined, rows: [row('sales', null)] } })
    expect(single.text()).toBe('No dataNo data')
    const several = mount(ChartTooltipContent, { props: { xValue: 'Feb', rows: [row('sales', null), row('cost', Number.NaN)] } })
    expect(several.text()).toContain('salesNo data')
    expect(several.text()).toContain('costNaN')
  })

  it('translates "No data" for the provider locale', () => {
    const wrapper = mount({
      render: () => h(InternationalizationProvider as Component, { locale: 'zh-CN' }, {
        default: () => h(ChartTooltipContent as Component, { xValue: 'Feb', rows: [row('sales', undefined)] }),
      }),
    })
    expect(wrapper.text()).toContain('无数据')
  })
})
