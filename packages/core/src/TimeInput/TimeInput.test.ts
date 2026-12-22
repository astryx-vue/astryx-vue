import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import InputGroup from '../InputGroup/InputGroup.vue'
import InputGroupText from '../InputGroup/InputGroupText.vue'
import { provideAstryxLocale } from '../locale/index.js'
import TimeInput from './TimeInput.vue'

describe('time input', () => {
  it('shows a 12-hour value and steps with the arrow keys', async () => {
    const wrapper = mount(TimeInput, {
      props: {
        'label': 'Appointment slot',
        'modelValue': '09:00',
        'increment': 15,
        'hasClear': true,
        'onUpdate:modelValue': value => wrapper.setProps({ modelValue: value as string | null }),
      },
    })
    const input = wrapper.get('input')
    expect((input.element as HTMLInputElement).value).toBe('9:00 AM')
    await input.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['09:15'])
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['09:00'])
  })

  it('keeps a typed time inside min and max', async () => {
    const wrapper = mount(TimeInput, {
      props: { label: 'Dinner reservation', modelValue: '18:00', min: '17:00', max: '22:00' },
    })
    const input = wrapper.get('input')
    await input.trigger('keydown', { key: 'ArrowUp' })
    await wrapper.setProps({ modelValue: '22:00' })
    await input.trigger('keydown', { key: 'ArrowUp' })
    const updates = wrapper.emitted('update:modelValue') ?? []
    expect(updates.at(-1)).not.toEqual(['22:15'])
    expect(updates.some(entry => entry[0] === '22:15')).toBe(false)
  })

  it('uses the Chinese placeholder', () => {
    const Parent = defineComponent({
      setup() {
        provideAstryxLocale('zh-CN')
        return () => h(TimeInput, { label: '时间', modelValue: null })
      },
    })
    const wrapper = mount(Parent)
    expect(wrapper.get('input').attributes('placeholder')).toBe('选择时间')
  })

  it('does not change a disabled value', async () => {
    const wrapper = mount(TimeInput, { props: { label: 'Disabled field', modelValue: '10:00', isDisabled: true } })
    await wrapper.get('input').trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('keeps a disabled field focusable without a disabledMessage', () => {
    const wrapper = mount(TimeInput, {
      props: { label: 'Disabled field', modelValue: '10:00', isDisabled: true },
      attachTo: document.body,
    })
    const input = wrapper.get('input')
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('aria-disabled')).toBe('true')
    input.element.focus()
    expect(document.activeElement).toBe(input.element)
    wrapper.unmount()
  })

  it('shows the labelTooltip through the field label', () => {
    const wrapper = mount(TimeInput, {
      attachTo: document.body,
      props: { label: 'Start time', modelValue: null, labelTooltip: 'Local time zone' },
    })
    // 气泡挂在 body 上，不在字段里面。
    expect(document.body.innerHTML).toContain('Local time zone')
    wrapper.unmount()
  })

  it('keeps the field focusable while a disabledMessage explains why', async () => {
    const wrapper = mount(TimeInput, {
      props: { label: 'Start time', modelValue: '10:00', isDisabled: true, disabledMessage: 'You need the Editor role' },
      attachTo: document.body,
    })
    const input = wrapper.get('input')
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('readonly')).toBe('')
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(input.attributes('aria-describedby')).toContain('disabled')
    input.element.focus()
    await wrapper.vm.$nextTick()
    const tooltip = document.querySelector<HTMLElement>('[role="tooltip"]')
    expect(tooltip?.textContent).toBe('You need the Editor role')
    expect(tooltip?.style.display).not.toBe('none')
    wrapper.unmount()
  })

  it('locks the field and shows a spinner while isLoading', async () => {
    const wrapper = mount(TimeInput, { props: { label: 'Start time', modelValue: '10:00', isLoading: true } })
    expect(wrapper.find('.astryx-spinner').exists()).toBe(true)
    expect(wrapper.get('input').attributes('readonly')).toBe('')
    await wrapper.get('input').trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('drops the format hint when a focused empty field becomes disabled, and restores it when re-enabled', async () => {
    const wrapper = mount(TimeInput, {
      props: { label: 'Time', modelValue: null, isDisabled: false, placeholder: 'Select a time' },
      attachTo: document.body,
    })
    const input = wrapper.get('input')
    await input.trigger('focus')
    expect(input.attributes('placeholder')).toBe('e.g., 2:30 PM')

    await wrapper.setProps({ isDisabled: true })
    expect(input.attributes('placeholder')).toBe('Select a time')

    await wrapper.setProps({ isDisabled: false })
    expect(input.attributes('placeholder')).toBe('e.g., 2:30 PM')
    wrapper.unmount()
  })

  it('describes a grouped field by its own status message under statusVariant="tooltip"', () => {
    const wrapper = mount(defineComponent({
      setup() {
        return () => h(InputGroup, { label: 'Schedule' }, {
          default: () => [
            h(InputGroupText, null, { default: () => 'Starts' }),
            h(TimeInput, {
              label: 'Start time',
              isLabelHidden: true,
              modelValue: '09:00',
              statusVariant: 'tooltip',
              status: { type: 'error', message: 'Start time is required' },
            }),
          ],
        })
      },
    }), { attachTo: document.body })
    const input = wrapper.get('input')
    const describedText = (input.attributes('aria-describedby') ?? '')
      .split(' ')
      .filter(Boolean)
      .map(id => document.getElementById(id)?.textContent?.trim())
      .join(' ')
    expect(describedText).toContain('Start time is required')
    wrapper.unmount()
  })
})
