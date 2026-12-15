import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import SelectableCard from '../SelectableCard/SelectableCard.vue'
import SelectableCardGroup from './SelectableCardGroup.vue'

enableAutoUnmount(afterEach)

const PLANS = ['Basic', 'Pro', 'Team']

function items(disabled?: string) {
  return () => PLANS.map(plan => h(SelectableCard, { key: plan, value: plan, label: plan, isDisabled: plan === disabled }, () => plan))
}

function single(options: { initial?: string | null, isDisabled?: boolean, onChange?: (value: unknown) => void, disabledCard?: string, htmlName?: string } = {}) {
  return mount(defineComponent({
    setup() {
      const value = ref<string | null>(options.initial ?? null)
      return () => h(SelectableCardGroup, {
        'label': 'Plan',
        'description': 'Billed monthly',
        'htmlName': options.htmlName,
        'isDisabled': options.isDisabled,
        'modelValue': value.value,
        'onUpdate:modelValue': (next: string | string[] | null) => {
          value.value = next as string
          options.onChange?.(next)
        },
      }, items(options.disabledCard))
    },
  }), { attachTo: document.body })
}

function multiple(onChange: (value: unknown) => void) {
  return mount(defineComponent({
    setup() {
      const value = ref<string[]>(['Basic'])
      return () => h(SelectableCardGroup, {
        'label': 'Add-ons',
        'type': 'multiple',
        'modelValue': value.value,
        'onUpdate:modelValue': (next: string | string[] | null) => {
          value.value = next as string[]
          onChange(next)
        },
      }, items())
    },
  }), { attachTo: document.body })
}

function radio(wrapper: ReturnType<typeof single>, name: string) {
  const input = wrapper.findAll<HTMLInputElement>('input[type="radio"]').find(node => node.attributes('aria-label') === name)
  if (input == null)
    throw new Error(`no radio ${name}`)
  return input
}

describe('selectableCardGroup', () => {
  it('type picks one choice or several and names it on the group', () => {
    const one = single({ initial: 'Pro' })
    expect(one.get('[role="radiogroup"]').attributes('data-type')).toBe('single')
    const several = multiple(() => {})
    expect(several.get('[role="group"]').attributes('data-type')).toBe('multiple')
    expect(several.findAll('input[type="checkbox"]').length).toBeGreaterThan(0)
  })

  it('a single choice is a named radiogroup of radios sharing one name', () => {
    const wrapper = single({ initial: 'Pro' })
    const group = wrapper.get('[role="radiogroup"]')
    const labelledBy = group.attributes('aria-labelledby')!
    expect(document.getElementById(labelledBy)?.textContent).toContain('Plan')
    expect(document.getElementById(group.attributes('aria-describedby')!)?.textContent).toContain('Billed monthly')
    const radios = wrapper.findAll<HTMLInputElement>('input[type="radio"]')
    expect(radios).toHaveLength(3)
    const names = new Set(radios.map(node => node.attributes('name')))
    expect(names.size).toBe(1)
    expect([...names][0]).toBeTruthy()
    expect(radio(wrapper, 'Pro').element.checked).toBe(true)
    expect(wrapper.find('input[type="checkbox"]').exists()).toBe(false)
  })

  it('choosing a card moves the selection and reports its value', async () => {
    const onChange = vi.fn()
    const wrapper = single({ initial: 'Basic', onChange })
    await wrapper.findAll('.astryx-card').find(card => card.text() === 'Team')!.trigger('click')
    expect(onChange).toHaveBeenCalledWith('Team')
    expect(radio(wrapper, 'Team').element.checked).toBe(true)
    expect(radio(wrapper, 'Basic').element.checked).toBe(false)
  })

  it('choosing the chosen card again changes nothing', async () => {
    const onChange = vi.fn()
    const wrapper = single({ initial: 'Basic', onChange })
    await wrapper.findAll('.astryx-card').find(card => card.text() === 'Basic')!.trigger('click')
    expect(onChange).not.toHaveBeenCalled()
    expect(radio(wrapper, 'Basic').element.checked).toBe(true)
  })

  /** 浏览器勾上一个单选框（方向键或读屏激活）时，会一并取消同名的已选单选框，再发出 change。 */
  async function checkNatively(wrapper: ReturnType<typeof single>, name: string) {
    for (const input of wrapper.findAll<HTMLInputElement>('input[type="radio"]'))
      input.element.checked = false
    radio(wrapper, name).element.checked = true
    await radio(wrapper, name).trigger('change')
  }

  function checkedRadios(wrapper: ReturnType<typeof single>) {
    return wrapper.findAll<HTMLInputElement>('input[type="radio"]').filter(input => input.element.checked).map(input => input.attributes('aria-label'))
  }

  it('a disabled group keeps its chosen radio checked, and so its Tab stop, when another radio is checked natively', async () => {
    const onChange = vi.fn()
    const wrapper = single({ initial: 'Basic', isDisabled: true, onChange })
    await checkNatively(wrapper, 'Pro')
    expect(onChange).not.toHaveBeenCalled()
    expect(checkedRadios(wrapper)).toEqual(['Basic'])
  })

  it('a card disabled on its own refuses a native check, and the chosen radio stays checked', async () => {
    const onChange = vi.fn()
    const wrapper = single({ initial: 'Basic', disabledCard: 'Team', onChange })
    await checkNatively(wrapper, 'Team')
    expect(onChange).not.toHaveBeenCalled()
    expect(checkedRadios(wrapper)).toEqual(['Basic'])
  })

  it('a native check the group takes moves the checked radio', async () => {
    const onChange = vi.fn()
    const wrapper = single({ initial: 'Basic', onChange })
    await checkNatively(wrapper, 'Pro')
    expect(onChange).toHaveBeenCalledWith('Pro')
    expect(checkedRadios(wrapper)).toEqual(['Pro'])
  })

  it('a disabled group selects nothing and keeps its cards focusable', async () => {
    const onChange = vi.fn()
    const wrapper = single({ isDisabled: true, onChange })
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-disabled')).toBe('true')
    await wrapper.findAll('.astryx-card').find(card => card.text() === 'Pro')!.trigger('click')
    expect(onChange).not.toHaveBeenCalled()
    for (const input of wrapper.findAll('input[type="radio"]')) {
      expect(input.attributes('aria-disabled')).toBe('true')
      expect(input.attributes('disabled')).toBeUndefined()
    }
  })

  it('several choices are a named group of checkboxes that toggle', async () => {
    const onChange = vi.fn()
    const wrapper = multiple(onChange)
    expect(wrapper.get('[role="group"]').attributes('aria-labelledby')).toBeTruthy()
    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(3)
    expect(wrapper.find('input[type="radio"]').exists()).toBe(false)
    const card = (name: string) => wrapper.findAll('.astryx-card').find(node => node.text() === name)!
    await card('Team').trigger('click')
    expect(onChange).toHaveBeenLastCalledWith(['Basic', 'Team'])
    await card('Basic').trigger('click')
    expect(onChange).toHaveBeenLastCalledWith(['Team'])
  })

  it('a member card outside a group is unselected and inert', async () => {
    const wrapper = mount(SelectableCard, { attachTo: document.body, props: { value: 'x', label: 'X' }, slots: { default: 'X' } })
    const input = wrapper.get('input')
    expect(input.attributes('aria-disabled')).toBe('true')
    expect((input.element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.get('.astryx-card').attributes('data-disabled')).toBe('disabled')
    await wrapper.get('.astryx-card').trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:isSelected')).toBeUndefined()
  })

  // happy-dom 的 FormData 不认 `form=""` 这种改归属，所以这里查属性和隐藏输入，不查 FormData。
  function submitted(wrapper: ReturnType<typeof mount>): Array<[string, string]> {
    return wrapper.findAll<HTMLInputElement>('input')
      .filter(node => node.attributes('form') !== '' && !node.element.disabled && node.attributes('name') != null)
      .filter(node => node.attributes('type') === 'hidden' || (node.element as HTMLInputElement).checked)
      .map(node => [node.attributes('name')!, node.element.value])
  }

  it('a disabled group submits nothing with its form, and keeps its grouping', () => {
    const wrapper = mount(defineComponent({ render: () => h(SelectableCardGroup, { label: 'Plan', modelValue: 'Pro', isDisabled: true, htmlName: 'plan' }, items()) }), { attachTo: document.body })
    expect(submitted(wrapper)).toEqual([])
    expect(wrapper.find('input[type="hidden"]').exists()).toBe(false)
    const names = new Set(wrapper.findAll('input[type="radio"]').map(node => node.attributes('name')))
    expect(names.size).toBe(1)
  })

  it('an enabled group submits the chosen card\'s value under htmlName', () => {
    const wrapper = mount(defineComponent({ render: () => h(SelectableCardGroup, { label: 'Plan', modelValue: 'Pro', htmlName: 'plan' }, items()) }), { attachTo: document.body })
    expect(submitted(wrapper)).toEqual([['plan', 'Pro']])
    expect(new Set(wrapper.findAll('input[type="radio"]').map(node => node.attributes('name'))).has('plan')).toBe(false)
  })

  it('a chosen card disabled on its own submits nothing, and the group keeps one form owner', () => {
    const wrapper = mount(defineComponent({ render: () => h(SelectableCardGroup, { label: 'Plan', modelValue: 'Team', htmlName: 'plan' }, items('Team')) }), { attachTo: document.body })
    expect(submitted(wrapper)).toEqual([])
    const owners = new Set(wrapper.findAll('input[type="radio"]').map(node => node.attributes('form')))
    expect([...owners]).toEqual([''])
  })

  it('checkbox cards submit their value under htmlName when selected, and a disabled card leaves the form', () => {
    const wrapper = mount(defineComponent({
      render: () => h(SelectableCardGroup, { label: 'Add-ons', type: 'multiple', modelValue: ['Basic', 'Team'], htmlName: 'addons' }, items('Team')),
    }), { attachTo: document.body })
    expect(submitted(wrapper)).toEqual([['addons', 'Basic']])
  })

  it('keeps the caller\'s aria-labelledby and aria-describedby beside its own', () => {
    const wrapper = mount(defineComponent({
      render: () => h('div', [
        h('span', { id: 'extra-label' }, 'Billing'),
        h('span', { id: 'extra-help' }, 'Change any time'),
        h(SelectableCardGroup, {
          'label': 'Plan',
          'description': 'Billed monthly',
          'modelValue': null,
          'aria-labelledby': 'extra-label',
          'aria-describedby': 'extra-help',
        }, items()),
      ]),
    }), { attachTo: document.body })
    const group = wrapper.get('[role="radiogroup"]')
    const labels = group.attributes('aria-labelledby')!.split(' ')
    expect(labels).toHaveLength(2)
    expect(labels[1]).toBe('extra-label')
    const described = group.attributes('aria-describedby')!.split(' ')
    expect(described[1]).toBe('extra-help')
    expect(document.getElementById(described[0]!)?.textContent).toContain('Billed monthly')
  })

  it('puts class and style on the field box, not the group', () => {
    const wrapper = mount(defineComponent({
      render: () => h(SelectableCardGroup, { label: 'Plan', modelValue: null, class: 'field-box', style: { marginTop: '7px' } }, items()),
    }), { attachTo: document.body })
    const group = wrapper.get('[role="radiogroup"]')
    expect(group.classes()).not.toContain('field-box')
    const box = group.element.closest<HTMLElement>('.field-box')
    expect(box).not.toBeNull()
    expect(box!.style.marginTop).toBe('7px')
  })

  it('styles the field box through container* and the group through control*', () => {
    const wrapper = mount(defineComponent({
      render: () => h(SelectableCardGroup, {
        label: 'Plan',
        modelValue: null,
        containerClass: 'box-a',
        containerStyle: { marginTop: '7px' },
        controlClass: 'ctl-a',
        controlStyle: { marginBottom: '9px' },
      }, items()),
    }), { attachTo: document.body })
    const group = wrapper.get('[role="radiogroup"]')
    const field = wrapper.get('.astryx-field')
    expect(field.classes()).toContain('box-a')
    expect(field.classes()).not.toContain('ctl-a')
    expect((field.element as HTMLElement).style.marginTop).toBe('7px')
    expect(group.classes()).toContain('ctl-a')
    expect((group.element as HTMLElement).style.marginBottom).toBe('9px')
  })

  it('a single choice with none chosen stays one Tab stop: Tab takes the other radios out for that press', async () => {
    const wrapper = single({ initial: null })
    const radios = wrapper.findAll<HTMLInputElement>('input[type="radio"]').map(node => node.element)
    radios[0]!.focus()
    radios[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
    expect(radios.map(radio => radio.getAttribute('tabindex'))).toEqual([null, '-1', '-1'])
    await new Promise<void>(resolve => setTimeout(resolve, 0))
    expect(radios.map(radio => radio.getAttribute('tabindex'))).toEqual([null, null, null])
  })

  it('a Tab press in a group of checkboxes leaves the Tab order alone', () => {
    const wrapper = multiple(() => {})
    const boxes = wrapper.findAll<HTMLInputElement>('input[type="checkbox"]').map(node => node.element)
    boxes[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
    expect(boxes.every(box => !box.hasAttribute('tabindex'))).toBe(true)
  })

  it('a caller\'s key and blur listeners on the group still run', () => {
    const onKeydown = vi.fn()
    const onFocusout = vi.fn()
    const wrapper = mount(defineComponent({
      render: () => h(SelectableCardGroup, { label: 'Plan', modelValue: null, onKeydown, onFocusout }, items()),
    }), { attachTo: document.body })
    const radio = wrapper.get('input[type="radio"]').element
    radio.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    radio.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    expect(onKeydown).toHaveBeenCalledTimes(1)
    expect(onFocusout).toHaveBeenCalledTimes(1)
  })
})

function clearable(options: { initial?: string | null, onChange?: (value: unknown) => void, onCardClick?: (plan: string) => void, keep?: boolean } = {}) {
  return mount(defineComponent({
    setup() {
      const value = ref<string | null>(options.initial ?? null)
      return () => h(SelectableCardGroup, {
        'label': 'Plan',
        'type': 'singleClearable',
        'modelValue': value.value,
        'onUpdate:modelValue': (next: string | string[] | null) => {
          if (!options.keep)
            value.value = next as string | null
          options.onChange?.(next)
        },
      }, () => PLANS.map(plan => h(SelectableCard, {
        key: plan,
        value: plan,
        label: plan,
        onClick: () => options.onCardClick?.(plan),
      }, () => plan)))
    },
  }), { attachTo: document.body })
}

describe('selectableCardGroup type="singleClearable"', () => {
  const card = (wrapper: ReturnType<typeof clearable>, name: string) => wrapper.findAll('.astryx-card').find(node => node.text() === name)!

  it('is a radiogroup of radios, and reflects its type', () => {
    const wrapper = clearable({ initial: 'Pro' })
    expect(wrapper.get('[role="radiogroup"]').attributes('data-type')).toBe('singleClearable')
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(3)
  })

  it('a click on the chosen card\'s surface clears it once', async () => {
    const onChange = vi.fn()
    const wrapper = clearable({ initial: 'Pro', onChange })
    await card(wrapper, 'Pro').trigger('click')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(radio(wrapper, 'Pro').element.checked).toBe(false)
  })

  it('a click on the chosen card\'s radio clears it once', async () => {
    const onChange = vi.fn()
    const wrapper = clearable({ initial: 'Pro', onChange })
    radio(wrapper, 'Pro').element.click()
    await nextTick()
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('space on the chosen radio clears it once; Enter never clears', async () => {
    const onChange = vi.fn()
    const wrapper = clearable({ initial: 'Pro', onChange })
    await radio(wrapper, 'Pro').trigger('keydown', { key: 'Enter' })
    expect(onChange).not.toHaveBeenCalled()
    await radio(wrapper, 'Pro').trigger('keydown', { key: ' ' })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('choosing another card still reports its value, and a cleared group picks again', async () => {
    const onChange = vi.fn()
    const wrapper = clearable({ initial: 'Pro', onChange })
    await card(wrapper, 'Team').trigger('click')
    expect(onChange).toHaveBeenLastCalledWith('Team')
    await card(wrapper, 'Team').trigger('click')
    expect(onChange).toHaveBeenLastCalledWith(null)
    await card(wrapper, 'Basic').trigger('click')
    expect(onChange).toHaveBeenLastCalledWith('Basic')
  })

  it('a caller\'s click listener on the chosen card\'s radio runs before the clear, also for Space', async () => {
    const calls: string[] = []
    const wrapper = clearable({
      initial: 'Pro',
      onChange: value => calls.push(`change:${value}`),
      onCardClick: plan => calls.push(`click:${plan}`),
    })
    radio(wrapper, 'Pro').element.click()
    await nextTick()
    expect(calls).toEqual(['click:Pro', 'change:null'])
    await card(wrapper, 'Team').trigger('click')
    calls.length = 0
    await radio(wrapper, 'Team').trigger('keydown', { key: ' ' })
    expect(calls).toEqual(['click:Team', 'change:null'])
  })

  it('after a clear the first radio is the Tab stop', async () => {
    const wrapper = clearable({ initial: 'Team' })
    expect(radio(wrapper, 'Team').attributes('tabindex')).toBe('0')
    await card(wrapper, 'Team').trigger('click')
    expect(radio(wrapper, 'Team').element.checked).toBe(false)
    expect(PLANS.map(plan => radio(wrapper, plan).attributes('tabindex'))).toEqual([undefined, '-1', '-1'])
  })

  it('when the parent keeps its value after a clear, the chosen radio stays the Tab stop', async () => {
    const onChange = vi.fn()
    const wrapper = clearable({ initial: 'Pro', onChange, keep: true })
    await card(wrapper, 'Pro').trigger('click')
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(radio(wrapper, 'Pro').element.checked).toBe(true)
    expect(radio(wrapper, 'Pro').attributes('tabindex')).toBe('0')
    expect(radio(wrapper, 'Basic').attributes('tabindex')).toBeUndefined()
  })

  it('a type="single" group never reports null for its chosen card', async () => {
    const onChange = vi.fn()
    const wrapper = single({ initial: 'Pro', onChange })
    radio(wrapper, 'Pro').element.click()
    await radio(wrapper, 'Pro').trigger('keydown', { key: ' ' })
    expect(onChange).not.toHaveBeenCalled()
  })
})
