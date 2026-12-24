import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import RadioList from '../Radio/RadioList.vue'
import RadioListItem from './RadioListItem.vue'

describe('radio list', () => {
  it('selects an item and lays the group out horizontally', async () => {
    const wrapper = mount(RadioList, {
      props: {
        'label': 'Size',
        'orientation': 'horizontal' as const,
        'modelValue': 'md',
        'onUpdate:modelValue': value => wrapper.setProps({ modelValue: value as string }),
      },
      slots: {
        default: `
          <RadioListItem label="Small" value="sm" />
          <RadioListItem label="Medium" value="md" />
        `,
      },
      global: { components: { RadioListItem } },
    })
    expect(wrapper.get('.astryx-radio-group').attributes('data-orientation')).toBe('horizontal')
    expect(wrapper.get('.astryx-radio').attributes('data-size')).toBe('md')
    await wrapper.findAll('input[type="radio"]')[0]?.setValue()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['sm'])
  })

  it('renders end content', () => {
    const wrapper = mount(RadioList, {
      props: { label: 'Plan', modelValue: '' },
      slots: {
        default: '<RadioListItem label="Free" value="free"><template #end>$0/mo</template></RadioListItem>',
      },
      global: { components: { RadioListItem } },
    })
    expect(wrapper.get('.astryx-radio-end').text()).toBe('$0/mo')
  })

  it('keeps every option focusable when a disabledMessage explains the group', async () => {
    const wrapper = mount(RadioList, {
      props: {
        label: 'Notification preference',
        modelValue: 'email',
        isDisabled: true,
        disabledMessage: 'Upgrade your account to change preferences',
      },
      slots: { default: '<RadioListItem label="Email" value="email" />' },
      global: { components: { RadioListItem } },
      attachTo: document.body,
    })
    const input = wrapper.get('input[type="radio"]')
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(input.attributes('form')).toBe('')
    expect(input.attributes('aria-describedby')).toContain('astryx-radio-group')

    await input.trigger('click')
    expect((input.element as HTMLInputElement).checked).toBe(true)
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('keeps a disabled group\'s radios in the tab order with aria-disabled without a disabledMessage', async () => {
    const wrapper = mount(RadioList, {
      props: { label: 'Plan', modelValue: 'free', isDisabled: true },
      slots: { default: '<RadioListItem label="Free" value="free" /><RadioListItem label="Pro" value="pro" />' },
      global: { components: { RadioListItem } },
      attachTo: document.body,
    })
    const [free, pro] = wrapper.findAll('input[type="radio"]')
    expect(free!.attributes('disabled')).toBeUndefined()
    expect(free!.attributes('aria-disabled')).toBe('true')
    expect(free!.attributes('form')).toBe('')
    expect(free!.attributes('aria-describedby')).toBeUndefined()

    await pro!.trigger('click')
    expect((pro!.element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('keeps an option disabled on its own natively disabled, a group reason or not', () => {
    const wrapper = mount(RadioList, {
      props: { label: 'Plan', modelValue: 'free', disabledMessage: 'Locked' },
      slots: { default: '<RadioListItem label="Free" value="free" /><RadioListItem label="Pro" value="pro" is-disabled />' },
      global: { components: { RadioListItem } },
    })
    const pro = wrapper.findAll('input[type="radio"]')[1]!
    expect(pro.attributes('disabled')).toBe('')
    expect(pro.attributes('aria-disabled')).toBeUndefined()
    expect(pro.attributes('aria-describedby')).toBeUndefined()
  })

  it('clears the checked radio on click and Space when isClearable is set, ignoring repeat and Enter', async () => {
    const wrapper = mount(RadioList, {
      props: { label: 'Plan', modelValue: 'pro', isClearable: true },
      slots: { default: '<RadioListItem label="Free" value="free" /><RadioListItem label="Pro" value="pro" />' },
      global: { components: { RadioListItem } },
    })
    const radios = wrapper.findAll('input[type="radio"]')
    const pro = radios[1]!
    await pro.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    const repeat = new KeyboardEvent('keydown', { key: ' ', repeat: true, cancelable: true })
    pro.element.dispatchEvent(repeat)
    expect(repeat.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await pro.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('keeps single Tab stop after clearing and resets name memory on leaving an empty group', async () => {
    const wrapper = mount(RadioList, {
      attachTo: document.body,
      props: { label: 'Plan', modelValue: 'pro', isClearable: true },
      slots: { default: '<RadioListItem label="Free" value="free" /><RadioListItem label="Pro" value="pro" />' },
      global: { components: { RadioListItem } },
    })
    const radios = wrapper.findAll('input[type="radio"]')
    await radios[1]!.trigger('click')
    await wrapper.setProps({ modelValue: null })
    expect(radios[0]!.attributes('tabindex')).toBeUndefined()
    expect(radios[1]!.attributes('tabindex')).toBe('-1')

    const setter = vi.spyOn(radios[0]!.element as HTMLInputElement, 'name', 'set')
    await wrapper.get('[role="radiogroup"]').trigger('focusout', { relatedTarget: document.body })
    expect(setter).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })
})
