import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CheckboxList from './CheckboxList.vue'
import CheckboxListItem from './CheckboxListItem.vue'

describe('checkbox list', () => {
  it('toggles a value in collection mode', async () => {
    const wrapper = mount(CheckboxList, {
      props: {
        'label': 'Add-on packages',
        'modelValue': ['free'],
        'onUpdate:modelValue': value => wrapper.setProps({ modelValue: value as string[] }),
      },
      slots: {
        default: `
          <CheckboxListItem label="Free tier" value="free" />
          <CheckboxListItem label="Pro tier" value="pro" />
        `,
      },
      global: { components: { CheckboxListItem } },
    })
    const inputs = wrapper.findAll('input[type="checkbox"]')
    expect((inputs[0]?.element as HTMLInputElement).checked).toBe(true)
    await inputs[1]?.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['free', 'pro']])
  })

  it('names the checkbox from the visible label in compact density', () => {
    const mountList = (density: 'compact' | 'balanced') => mount(CheckboxList, {
      props: { label: 'Triggers', modelValue: [], density },
      slots: { default: '<CheckboxListItem label="Pull requests" value="pr" />' },
      global: { components: { CheckboxListItem } },
    })
    const compact = mountList('compact')
    const input = compact.get('input[type="checkbox"]')
    const labelledBy = input.attributes('aria-labelledby')
    expect(labelledBy).toBeTruthy()
    expect(compact.get(`#${labelledBy}`).text()).toBe('Pull requests')
    expect(compact.find('label').text()).toBe('Checkbox')

    const balanced = mountList('balanced')
    expect(balanced.find('label').text()).toBe('Pull requests')
  })

  it('fills a checked row and leaves the indeterminate select-all row clear', () => {
    const wrapper = mount(CheckboxList, {
      props: { label: 'Include in export' },
      slots: {
        default: '<CheckboxListItem label="Select all" is-checked="indeterminate" /><CheckboxListItem label="History" :is-checked="true" />',
      },
      global: { components: { CheckboxListItem } },
    })
    const rows = wrapper.findAll('.astryx-item')
    expect(rows[0]?.find('.astryx-checkbox-indicator').attributes('data-state')).toBe('indeterminate')
    expect(rows[0]?.attributes('data-selected')).toBeUndefined()
    expect(rows[1]?.attributes('data-selected')).toBe('true')
  })

  it('supports a standalone select-all item', async () => {
    const wrapper = mount(CheckboxList, {
      props: { label: 'Include in export' },
      slots: {
        default: '<CheckboxListItem label="Select all" :is-checked="false" />',
      },
      global: { components: { CheckboxListItem } },
    })
    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(wrapper.findComponent(CheckboxListItem).emitted('check')?.[0]).toEqual([true])
  })

  it('blocks a read-only group without dimming it', async () => {
    const wrapper = mount(CheckboxList, {
      props: { label: 'Export', modelValue: ['csv'], isReadOnly: true },
      slots: { default: '<CheckboxListItem label="CSV" value="csv" />' },
      global: { components: { CheckboxListItem } },
    })
    const input = wrapper.get('input[type="checkbox"]')
    expect(input.attributes('aria-readonly')).toBe('true')
    expect(input.attributes('disabled')).toBeUndefined()
    await input.setValue(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('keeps a disabled group focusable when a disabledMessage is provided', () => {
    const wrapper = mount(CheckboxList, {
      props: { label: 'Export', modelValue: [], isDisabled: true, disabledMessage: 'Ask an administrator' },
      slots: { default: '<CheckboxListItem label="CSV" value="csv" />' },
      global: { components: { CheckboxListItem } },
    })
    const input = wrapper.get('input[type="checkbox"]')
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(wrapper.text()).toContain('Ask an administrator')
  })

  it.each([
    ['a disabled list', { isDisabled: true }, '<CheckboxListItem label="CSV" value="csv" /><CheckboxListItem label="PDF" value="pdf" />', [true, true]],
    ['a disabled row', {}, '<CheckboxListItem label="CSV" value="csv" /><CheckboxListItem label="PDF" value="pdf" is-disabled />', [false, true]],
  ])('keeps the rows of %s focusable and unchanged', async (_name, extraProps, rows, expectedDisabled) => {
    const wrapper = mount(CheckboxList, {
      attachTo: document.body,
      props: { label: 'Export', modelValue: [], ...extraProps },
      slots: { default: rows },
      global: { components: { CheckboxListItem } },
    })
    const inputs = wrapper.findAll<HTMLInputElement>('input[type="checkbox"]')

    expect(inputs.map(input => input.attributes('aria-disabled') === 'true')).toEqual(expectedDisabled)
    for (const input of inputs) {
      expect(input.attributes('disabled')).toBeUndefined()
      input.element.focus()
      expect(document.activeElement).toBe(input.element)
    }

    const disabledInput = inputs[1]!
    await disabledInput.trigger('click')
    expect(disabledInput.element.checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('still accepts the older disabledReason name', () => {
    const wrapper = mount(CheckboxList, {
      props: { label: 'Export', modelValue: [], isDisabled: true, disabledReason: 'Ask an administrator' },
      slots: { default: '<CheckboxListItem label="CSV" value="csv" />' },
      global: { components: { CheckboxListItem } },
    })
    expect(wrapper.get('input[type="checkbox"]').attributes('aria-disabled')).toBe('true')
    expect(wrapper.text()).toContain('Ask an administrator')
  })

  it('shows a spinner while a change action is still running', async () => {
    let finish = () => {}
    const wrapper = mount(CheckboxList, {
      props: {
        'label': 'Export',
        'modelValue': [] as string[],
        'onUpdate:modelValue': value => wrapper.setProps({ modelValue: value as string[] }),
        'changeAction': () => new Promise<void>((resolve) => {
          finish = resolve
        }),
      },
      slots: { default: '<CheckboxListItem label="CSV" value="csv" />' },
      global: { components: { CheckboxListItem } },
    })
    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(wrapper.find('.astryx-checkbox-spinner').exists()).toBe(true)
    expect(wrapper.get('input[type="checkbox"]').attributes('aria-busy')).toBe('true')
    finish()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(wrapper.find('.astryx-checkbox-spinner').exists()).toBe(false)
  })

  it('shows a spinner for a loading row and blocks that row', async () => {
    const wrapper = mount(CheckboxList, {
      props: { label: 'Export', modelValue: [] },
      slots: {
        default: `
          <CheckboxListItem label="CSV" value="csv" :is-loading="true" />
          <CheckboxListItem label="JSON" value="json" />
        `,
      },
      global: { components: { CheckboxListItem } },
    })
    const inputs = wrapper.findAll('input[type="checkbox"]')
    expect(wrapper.find('.astryx-checkbox-spinner').exists()).toBe(true)
    expect(inputs[0]?.attributes('aria-busy')).toBe('true')
    await inputs[0]?.setValue(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('exposes the checkbox-list-item theme target class on collection and standalone rows', () => {
    const inGroup = mount(CheckboxList, {
      props: { label: 'Export', modelValue: ['csv'] },
      slots: { default: '<CheckboxListItem label="CSV" value="csv" />' },
      global: { components: { CheckboxListItem } },
    })
    const groupRow = inGroup.get('li')
    expect(groupRow.classes()).toContain('astryx-item')
    expect(groupRow.classes()).toContain('astryx-list-item')
    expect(groupRow.classes()).toContain('astryx-checkbox-list-item')
    expect(groupRow.attributes('data-selected')).toBe('true')

    const standalone = mount(CheckboxListItem, {
      props: { label: 'Terms', isChecked: true, isDisabled: true },
    })
    const standaloneRow = standalone.get('li')
    expect(standaloneRow.classes()).toContain('astryx-checkbox-list-item')
    expect(standaloneRow.attributes('data-disabled')).toBe('true')
  })
})
