import type { SliderValue } from './types.js'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import InternationalizationProvider from '../InternationalizationProvider/InternationalizationProvider.vue'
import Slider from './Slider.vue'

enableAutoUnmount(afterEach)

function renderText(props: Record<string, unknown>) {
  return mount(Slider, { props: { 'label': 'Volume', 'valueDisplay': 'text', 'modelValue': 0 as SliderValue, 'onUpdate:modelValue': () => {}, ...props } as never })
}

describe('slider text value', () => {
  it('reserves room for its longest value, so the track keeps its length', async () => {
    const wrapper = renderText({ modelValue: 5 as SliderValue })
    const value = wrapper.get('.astryx-slider-value')
    expect(value.text()).toBe('5')
    // "100" plus one ch.
    expect((value.element as HTMLElement).style.minInlineSize).toBe('min(4ch, 50%)')
    await wrapper.setProps({ modelValue: 100 })
    expect((value.element as HTMLElement).style.minInlineSize).toBe('min(4ch, 50%)')
  })

  it('measures what formatValue writes and a range\'s two values', () => {
    const percent = renderText({ modelValue: 5 as SliderValue, formatValue: (value: number) => `${value}%` })
    expect((percent.get('.astryx-slider-value').element as HTMLElement).style.minInlineSize).toBe('min(5ch, 50%)')
    const range = renderText({ modelValue: [20, 80] as SliderValue })
    expect(range.get('.astryx-slider-value').text()).toBe('20 – 80')
    // "000 – 000" plus one ch.
    expect((range.get('.astryx-slider-value').element as HTMLElement).style.minInlineSize).toBe('min(10ch, 50%)')
  })

  it('samples the ends above 200 steps, and counts a max off the step grid', () => {
    const wide = renderText({ modelValue: 0 as SliderValue, min: 0, max: 100000, step: 1 })
    expect((wide.get('.astryx-slider-value').element as HTMLElement).style.minInlineSize).toBe('min(7ch, 50%)')
    const offGrid = renderText({ modelValue: 0 as SliderValue, min: 0, max: 10.5, step: 2 })
    expect((offGrid.get('.astryx-slider-value').element as HTMLElement).style.minInlineSize).toBe('min(5ch, 50%)')
  })

  it('writes a range from the locale\'s rangeValue message', () => {
    const wrapper = mount(InternationalizationProvider, {
      props: { locale: 'en', overrides: { en: { '@astryx.slider.rangeValue': 'from {start} to {end}' } } },
      slots: { default: () => h(Slider, { 'label': 'Price', 'valueDisplay': 'text', 'modelValue': [20, 80], 'onUpdate:modelValue': () => {} }) },
    })
    expect(wrapper.get('.astryx-slider-value').text()).toBe('from 20 to 80')
  })
})
