import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { SizeProvider } from '../SizeContext/SizeContext.js'
import Toolbar from '../Toolbar/Toolbar.vue'
import ToggleButton from './ToggleButton.vue'
import ToggleButtonGroup from './ToggleButtonGroup.vue'

describe('toggleButton SizeContext inheritance', () => {
  it('inherits size from enclosing Toolbar when own size is omitted', () => {
    const wrapper = mount(Toolbar, {
      props: { label: 'Format', size: 'sm' },
      slots: {
        start: () => [
          h(ToggleButton, { label: 'Bold' }),
          h(ToggleButton, { label: 'Italic', size: 'lg' }),
        ],
      },
    })
    const buttons = wrapper.findAll('.astryx-toggle-button')
    expect(buttons[0]!.attributes('data-size')).toBe('sm')
    expect(buttons[1]!.attributes('data-size')).toBe('lg')
  })

  it('inherits SizeContext through ToggleButtonGroup without group size, and lets group size override context', () => {
    const inherited = mount(SizeProvider, {
      props: { value: 'sm' },
      slots: {
        default: () => h(ToggleButtonGroup, { label: 'Align' }, () => [
          h(ToggleButton, { value: 'left', label: 'Left' }),
          h(ToggleButton, { value: 'right', label: 'Right', size: 'lg' }),
        ]),
      },
    })
    expect(inherited.get('.astryx-toggle-button-group').attributes('data-size')).toBe('sm')
    const buttons = inherited.findAll('.astryx-toggle-button')
    expect(buttons[0]!.attributes('data-size')).toBe('sm')
    expect(buttons[1]!.attributes('data-size')).toBe('lg')

    const overridden = mount(SizeProvider, {
      props: { value: 'sm' },
      slots: {
        default: () => h(ToggleButtonGroup, { label: 'Align', size: 'md' }, () => [
          h(ToggleButton, { value: 'left', label: 'Left' }),
        ]),
      },
    })
    expect(overridden.get('.astryx-toggle-button-group').attributes('data-size')).toBe('md')
    expect(overridden.get('.astryx-toggle-button').attributes('data-size')).toBe('md')
  })
})
