import type { VueWrapper } from '@vue/test-utils'
import type { RadioValue } from './types.js'
import { renderToString } from '@vue/server-renderer'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import Radio from './Radio.vue'
import RadioGroup from './RadioGroup.vue'
import RadioList from './RadioList.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
})

function renderGroup(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}): VueWrapper<InstanceType<typeof RadioGroup>> {
  const wrapper: VueWrapper<InstanceType<typeof RadioGroup>> = mount(RadioGroup, {
    attachTo: document.body,
    props: {
      'label': 'Size',
      'modelValue': 'md',
      'onUpdate:modelValue': (value: unknown) => { void wrapper.setProps({ modelValue: value as RadioValue }) },
      ...props,
    },
    slots,
  })
  return wrapper
}

describe('radio', () => {
  it('selects a value via RadioGroup slot', async () => {
    const wrapper = renderGroup({}, {
      default: () => [
        h(Radio, { value: 'sm', label: 'Small' }),
        h(Radio, { value: 'md', label: 'Medium' }),
        h(Radio, { value: 'lg', label: 'Large' }),
      ],
    })
    const inputs = wrapper.findAll<HTMLInputElement>('input[type="radio"]')
    expect(inputs[1]?.element.checked).toBe(true)
    await inputs[2]?.setValue()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['lg'])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe('lg')
  })

  it('selects a value via RadioList options', async () => {
    const wrapper: VueWrapper<InstanceType<typeof RadioList>> = mount(RadioList, {
      attachTo: document.body,
      props: {
        'label': 'Size',
        'modelValue': 'md',
        'options': [
          { value: 'sm', label: 'Small' },
          { value: 'md', label: 'Medium' },
          { value: 'lg', label: 'Large' },
        ],
        'onUpdate:modelValue': (value: unknown) => { void wrapper.setProps({ modelValue: value as RadioValue }) },
      },
    })
    const inputs = wrapper.findAll<HTMLInputElement>('input[type="radio"]')
    expect(inputs).toHaveLength(3)
    await inputs[0]?.setValue()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['sm'])
  })

  it('links the group label and radiogroup role', () => {
    const wrapper = renderGroup({ id: 'size', options: [{ value: 'sm', label: 'Small' }] })
    const group = wrapper.get('[role="radiogroup"]')
    expect(group.attributes('aria-labelledby')).toBe('size-label')
    expect(wrapper.get('#size-label').attributes('for')).toBeUndefined()
  })

  it('keeps a caller aria-labelledby on the radiogroup', () => {
    const wrapper = mount(RadioGroup, {
      props: { id: 'size', label: 'Size', modelValue: 'md', options: [{ value: 'md', label: 'Medium' }] },
      attrs: { 'aria-labelledby': 'external-label' },
    })
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-labelledby')).toBe('size-label external-label')
  })

  it('disables individual options and the whole group with aria-disabled so they stay focusable', async () => {
    const wrapper = renderGroup({
      options: [
        { value: 'sm', label: 'Small' },
        { value: 'md', label: 'Medium', isDisabled: true },
      ],
    })
    const inputs = wrapper.findAll('input')
    expect(inputs[1]?.attributes('disabled')).toBeUndefined()
    expect(inputs[1]?.attributes('aria-disabled')).toBe('true')
    await wrapper.setProps({ isDisabled: true })
    expect(inputs[0]?.attributes('disabled')).toBeUndefined()
    expect(inputs[0]?.attributes('aria-disabled')).toBe('true')
    expect(inputs[1]?.attributes('disabled')).toBeUndefined()
    expect(inputs[1]?.attributes('aria-disabled')).toBe('true')
  })

  it('keeps an individually disabled radio focusable, blocks click/Space selection, detaches group when checked & disabled, and does not block required form when all disabled', async () => {
    const host = mount({
      render: () => h('form', [
        h(RadioGroup, {
          name: 'plan',
          label: 'Plan',
          modelValue: 'pro',
          options: [
            { value: 'free', label: 'Free' },
            { value: 'pro', label: 'Pro', isDisabled: true },
          ],
        }),
      ]),
    }, { attachTo: document.body })
    const radios = host.findAll<HTMLInputElement>('input[type="radio"]')
    await nextTick()
    radios[1]!.element.focus()
    expect(document.activeElement).toBe(radios[1]!.element)
    expect(radios[0]!.attributes('form')).toBe('')
    expect(radios[1]!.attributes('form')).toBe('')

    await radios[1]!.trigger('click')
    await radios[1]!.trigger('keydown', { key: ' ' })
    expect(radios[1]!.attributes('aria-disabled')).toBe('true')

    const allDisabled = mount({
      render: () => h('form', [
        h(RadioGroup, {
          name: 'tier',
          label: 'Tier',
          modelValue: null,
          isRequired: true,
          options: [
            { value: 'a', label: 'A', isDisabled: true },
            { value: 'b', label: 'B', isDisabled: true },
          ],
        }),
      ]),
    }, { attachTo: document.body })
    expect((allDisabled.get('form').element as HTMLFormElement).checkValidity()).toBe(true)

    // 选中值移离禁用项后，整组移除 form="" 恢复表单提交。
    const switchable = mount(RadioGroup, {
      attachTo: document.body,
      props: {
        name: 'tier',
        label: 'Tier',
        modelValue: 'pro',
        options: [
          { value: 'free', label: 'Free' },
          { value: 'pro', label: 'Pro', isDisabled: true },
        ],
      },
    })
    await nextTick()
    let swRadios = switchable.findAll<HTMLInputElement>('input[type="radio"]')
    expect(swRadios[0]!.attributes('form')).toBe('')
    expect(swRadios[1]!.attributes('form')).toBe('')

    await switchable.setProps({ modelValue: 'free' })
    await nextTick()
    swRadios = switchable.findAll<HTMLInputElement>('input[type="radio"]')
    expect(swRadios[0]!.attributes('form')).toBeUndefined()
    expect(swRadios[1]!.attributes('form')).toBeUndefined()

    // 未选中的禁用项点击、Space、change 均不选中也不 emit。
    await swRadios[1]!.trigger('click')
    await swRadios[1]!.trigger('keydown', { key: ' ' })
    await swRadios[1]!.trigger('change')
    expect(swRadios[1]!.element.checked).toBe(false)
    expect(switchable.emitted('update:modelValue')).toBeUndefined()

    host.unmount()
    allDisabled.unmount()
    switchable.unmount()
  })

  it('renders server-side with checked state', async () => {
    const html = await renderToString(createSSRApp({
      render: () => h(RadioGroup, { label: 'Size', modelValue: 'lg', options: [{ value: 'sm', label: 'Small' }, { value: 'lg', label: 'Large' }] }),
    }))
    expect(html).toContain('role="radiogroup"')
    expect(html).toContain('value="lg"')
    expect(html).toContain('checked')
  })
})
