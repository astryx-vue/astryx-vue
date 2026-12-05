import type { MultiSelectorTriggerProps } from './types.js'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import { multiSelectorMessages } from '../locale/messages/multi-selector.js'
import MultiSelector from './MultiSelector.vue'

/**
 * 只读时调用方的触发控件不声称有弹出面板，而是一个只读的 combobox：
 * 以字段的 label 命名，并由一段隐藏的「只读」说明描述。
 */

const options = ['Read', 'Write']

function mountCustom(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
  return mount(MultiSelector, {
    attachTo: document.body,
    props: { label: 'Access', options, modelValue: ['Read'], ...props },
    attrs,
    slots: {
      trigger: (bindings: MultiSelectorTriggerProps) => h('span', { ...bindings, tabindex: 0 }, 'Read'),
    },
  })
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('multi selector read-only caller trigger', () => {
  it('is a named read-only combobox with no popup attributes', () => {
    const wrapper = mountCustom({ isReadOnly: true })
    const control = wrapper.get('span[tabindex="0"]')
    expect(control.attributes('role')).toBe('combobox')
    expect(control.attributes('aria-label')).toBe('Access')
    expect(control.attributes('aria-readonly')).toBe('true')
    expect(control.attributes('aria-expanded')).toBe('false')
    expect(control.attributes('aria-haspopup')).toBeUndefined()
    expect(control.attributes('aria-controls')).toBeUndefined()
    const description = document.getElementById(control.attributes('aria-describedby')!)
    expect(description?.textContent).toBe('Read only')
    wrapper.unmount()
  })

  it('keeps a caller name from aria-labelledby instead of the label', () => {
    const wrapper = mountCustom({ isReadOnly: true }, { 'aria-labelledby': 'outside-name' })
    const control = wrapper.get('span[tabindex="0"]')
    expect(control.attributes('aria-label')).toBeUndefined()
    expect(control.attributes('aria-labelledby')).toBe('outside-name')
    wrapper.unmount()
  })

  it('leaves an editable caller trigger as a popup button', () => {
    const wrapper = mountCustom()
    const control = wrapper.get('span[tabindex="0"]')
    expect(control.attributes('role')).toBeUndefined()
    expect(control.attributes('aria-haspopup')).toBe('listbox')
    expect(control.attributes('aria-readonly')).toBeUndefined()
    expect(document.body.textContent).not.toContain('Read only')
    wrapper.unmount()
  })
})

describe('multi selector label tooltip and overflow count', () => {
  it('puts an info tip at the end of the label', () => {
    const wrapper = mount(MultiSelector, {
      attachTo: document.body,
      props: { label: 'Access', options, labelTooltip: 'Who can open it' },
    })
    expect(wrapper.find('.astryx-field-label-info-tip').exists()).toBe(true)
    wrapper.unmount()
  })

  it('formats the overflow count as a number', () => {
    expect(multiSelectorMessages.en.more(1234)).toBe('+1,234')
  })
})
