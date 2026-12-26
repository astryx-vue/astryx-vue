import { VStack } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ChartTooltipContent from './ChartTooltipContent.vue'

function row(key: string, formattedValue: string) {
  return { key, label: key, value: formattedValue, formattedValue, color: 'red', type: 'bar' as const }
}

describe('chartTooltip default content', () => {
  it('shows the heading text and the bare formatted value for one series', () => {
    const single = mount(ChartTooltipContent, { props: { xText: 'No data', rows: [row('sales', 'No data')] } })
    expect(single.text()).toBe('No dataNo data')
  })

  it('labels every row when the chart draws more than one primary series, also for a single row', () => {
    const labelled = mount(ChartTooltipContent, { props: { xText: 'Feb', rows: [row('sales', '$5')], labelRows: true } })
    expect(labelled.text()).toBe('Febsales$5')
    const several = mount(ChartTooltipContent, { props: { xText: 'Feb', rows: [row('sales', 'No data'), row('cost', 'NaN')] } })
    expect(several.text()).toContain('salesNo data')
    expect(several.text()).toContain('costNaN')
  })

  it('uses gap 2 between the heading and rows and between series rows', () => {
    const wrapper = mount(ChartTooltipContent, {
      props: { xText: 'Feb', rows: [row('sales', '$5'), row('cost', '$3')] },
    })
    const stacks = wrapper.findAllComponents(VStack)
    expect(stacks.length).toBeGreaterThanOrEqual(2)
    expect(stacks[0]!.props('gap')).toBe(2)
    expect(stacks[1]!.props('gap')).toBe(2)
  })
})
