import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, h, nextTick, ref } from 'vue'
import CheckboxInput from '../CheckboxInput/CheckboxInput.vue'
import SelectableCardGroup from '../SelectableCardGroup/SelectableCardGroup.vue'
import SelectableCard from './SelectableCard.vue'
import SelectableCardIndicatorState from './SelectableCardIndicatorState.vue'
import { selectableCardInputKey } from './selectableCardInput.js'

const Harness = defineComponent({
  components: { SelectableCard },
  setup() {
    const selected = ref(false)
    return { selected }
  },
  template: `
    <SelectableCard v-model:is-selected="selected" label="Pro plan">
      <span data-testid="title">Pro</span>
      <button type="button" data-testid="info">Details</button>
    </SelectableCard>
  `,
})

describe('selectable card', () => {
  it('toggles from the surface, space, and enter', async () => {
    const wrapper = mount(Harness)
    await wrapper.get('[data-testid="title"]').trigger('click')
    expect(wrapper.vm.selected).toBe(true)
    expect(wrapper.get('.astryx-card').attributes('data-selected')).toBe('true')

    const checkbox = wrapper.get('input[type="checkbox"]')
    await checkbox.setValue(false)
    expect(wrapper.vm.selected).toBe(false)

    await checkbox.trigger('keydown', { key: 'Enter' })
    expect(wrapper.vm.selected).toBe(true)
  })

  it('does not toggle when a nested button is clicked', async () => {
    const wrapper = mount(Harness)
    await wrapper.get('[data-testid="info"]').trigger('click')
    expect(wrapper.vm.selected).toBe(false)
  })

  it('ignores activation while disabled', async () => {
    const wrapper = mount(SelectableCard, {
      attachTo: document.body,
      props: { label: 'Pro', isSelected: false, isDisabled: true },
      slots: { default: 'Pro' },
    })
    await wrapper.get('.astryx-card').trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
    const input = wrapper.get('input')
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('aria-disabled')).toBe('true')
    input.element.focus()
    expect(document.activeElement).toBe(input.element)
    await input.trigger('keydown', { key: ' ' })
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('change')).toBeUndefined()
    wrapper.unmount()
  })

  it('marks an enabled card as pressable', () => {
    const wrapper = mount(SelectableCard, {
      props: { isSelected: false, label: 'Pro' },
      slots: { default: 'Pro' },
    })
    expect(wrapper.get('.astryx-card').attributes('data-astryx-pressable')).toBe('')
  })
})

describe('selectable card as a group radio', () => {
  function radioCard(isSelected: boolean, extra: { isDisabled?: boolean } = {}) {
    const onMemberChange = vi.fn()
    const wrapper = mount(SelectableCard, {
      attachTo: document.body,
      props: { label: 'Pro', value: 'pro', ...extra },
      slots: { default: 'Pro' },
      global: {
        provide: {
          [selectableCardInputKey as symbol]: computed(() => ({
            inputType: 'radio' as const,
            inputName: 'plan',
            submitName: 'plan-submit',
            isDisabled: false,
            isClearable: false,
            isSelected: (value: string) => isSelected && value === 'pro',
            onMemberChange,
          })),
        },
      },
    })
    return { wrapper, onMemberChange }
  }

  it('renders a native radio carrying the group name and value', () => {
    const { wrapper } = radioCard(true)
    const input = wrapper.get('input')
    expect(input.attributes('type')).toBe('radio')
    expect(input.attributes('name')).toBe('plan')
    expect(input.attributes('value')).toBe('pro')
    expect(input.attributes('form')).toBe('')
    expect((input.element as HTMLInputElement).checked).toBe(true)
    const hidden = wrapper.get('input[type="hidden"]')
    expect(hidden.attributes('name')).toBe('plan-submit')
    expect(hidden.attributes('value')).toBe('pro')
    wrapper.unmount()
  })

  it('selects on click or Enter and never deselects itself', async () => {
    const selected = radioCard(true)
    await selected.wrapper.get('.astryx-card').trigger('click')
    await selected.wrapper.get('input').trigger('keydown', { key: 'Enter' })
    expect(selected.onMemberChange).not.toHaveBeenCalled()
    selected.wrapper.unmount()

    const idle = radioCard(false)
    await idle.wrapper.get('input').trigger('keydown', { key: 'Enter' })
    expect(idle.onMemberChange).toHaveBeenCalledWith('pro', true)
    expect(idle.wrapper.emitted('change')).toBeUndefined()
    idle.wrapper.unmount()
  })

  it('keeps a disabled radio card focusable and unselectable', async () => {
    const { wrapper, onMemberChange } = radioCard(false, { isDisabled: true })
    const input = wrapper.get('input')
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(input.attributes('disabled')).toBeUndefined()
    await wrapper.get('.astryx-card').trigger('click')
    await input.trigger('keydown', { key: 'Enter' })
    expect(onMemberChange).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('a card that binds isSelected stays standalone in a group, and its value reaches no root', async () => {
    const onMemberChange = vi.fn()
    const wrapper = mount(SelectableCard, {
      attachTo: document.body,
      props: { label: 'Pro', value: 'pro', isSelected: false },
      global: {
        provide: {
          [selectableCardInputKey as symbol]: computed(() => ({
            inputType: 'radio' as const,
            inputName: 'plan',
            submitName: 'plan',
            isDisabled: false,
            isClearable: false,
            isSelected: () => true,
            onMemberChange,
          })),
        },
      },
    })
    expect(wrapper.get('input').attributes('type')).toBe('checkbox')
    expect(wrapper.get('.astryx-card').attributes('value')).toBeUndefined()
    await wrapper.get('.astryx-card').trigger('click')
    expect(onMemberChange).not.toHaveBeenCalled()
    expect(wrapper.emitted('change')).toEqual([[true]])
    wrapper.unmount()
  })

  it('stays a checkbox outside a group', () => {
    const wrapper = mount(SelectableCard, { props: { label: 'A', isSelected: false } })
    expect(wrapper.get('input').attributes('type')).toBe('checkbox')
  })

  it('reflects disabled on the selectable-card target, so a theme can style a disabled card', () => {
    const enabled = mount(SelectableCard, { props: { isSelected: true, label: 'Pro', variant: 'blue' } })
    const card = enabled.get('.astryx-selectable-card')
    expect(card.attributes('data-variant')).toBe('blue')
    expect(card.attributes('data-disabled')).toBeUndefined()
    const disabled = mount(SelectableCard, { props: { isSelected: true, isDisabled: true, label: 'Pro' } })
    expect(disabled.get('.astryx-selectable-card').attributes('data-disabled')).toBe('disabled')
  })

  it('rings only for its own checkbox; a control in its children rings itself', () => {
    const wrapper = mount(Harness)
    expect(wrapper.get('input[type="checkbox"]').attributes()).toHaveProperty('data-astryx-focus-owner')
    expect(wrapper.get('[data-testid="info"]').attributes()).not.toHaveProperty('data-astryx-focus-owner')
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/clickable-card.css'), 'utf8')
    expect(css).toContain('.astryx-clickable-card:has(> [data-astryx-focus-owner]:focus-visible)')
    expect(css).not.toContain(':focus-within')
  })

  it('draws a Highlight ring on a selected card under forced colors, on a layer that takes no space', () => {
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/clickable-card.css'), 'utf8')
    const forced = css.slice(css.indexOf('@media (forced-colors: active)'))
    expect(forced).toMatch(/\.astryx-selectable-card\[data-selected='true'\]::after \{\s*border: 2px solid Highlight;/)
    // 禁用的卡片也保留这一层：它的 ::after 不随禁用去掉。
    expect(css).toMatch(/\.astryx-clickable-card::after \{[^}]*content: '';[^}]*position: absolute;[^}]*inset: 0;/)
  })
})

describe('selectable card: a read-only control inside', () => {
  const Nested = {
    template: `
      <CheckboxInput label="Pinned" :model-value="true" is-read-only />
      <input aria-label="Plan code" aria-readonly="true" readonly value="PRO">
    `,
    components: { CheckboxInput },
  }

  function targets(wrapper: ReturnType<typeof mount>) {
    return [
      wrapper.get('input[aria-label="Plan code"]'),
      wrapper.findAll('input[type="checkbox"]').find(node => node.attributes('aria-label') !== 'Plan')!,
    ]
  }

  it('a click on it changes no selection on a standalone card', async () => {
    const wrapper = mount(SelectableCard, {
      attachTo: document.body,
      props: { label: 'Plan', isSelected: false },
      slots: { default: Nested },
    })
    for (const target of targets(wrapper))
      await target.trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
    wrapper.unmount()
  })

  it('a click on it picks no member in a group', async () => {
    const onChange = vi.fn()
    const wrapper = mount(SelectableCardGroup, {
      attachTo: document.body,
      props: { 'label': 'Plans', 'modelValue': null, 'onUpdate:modelValue': onChange },
      slots: { default: () => h(SelectableCard, { value: 'pro', label: 'Pro' }, { default: () => h(Nested) }) },
    })
    for (const target of targets(wrapper))
      await target.trigger('click')
    expect(onChange).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('selectableCard start indicator and SelectableCardIndicatorState', () => {
  it('draws a decorative theme indicator by default and hides it when renderIndicator returns null', () => {
    const withDefault = mount(SelectableCard, {
      props: { label: 'Pro', isSelected: true },
      slots: { default: () => 'Pro' },
    })
    const indicator = withDefault.find('.astryx-selectable-card__indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.attributes('aria-hidden')).toBe('true')
    expect(withDefault.find('.astryx-checkbox-indicator').exists()).toBe(true)

    const radioGroup = mount(SelectableCardGroup, {
      props: { label: 'Plans', modelValue: 'pro' },
      slots: { default: () => h(SelectableCard, { value: 'pro', label: 'Pro' }, { default: () => 'Pro' }) },
    })
    expect(radioGroup.find('.astryx-radio-indicator').exists()).toBe(true)

    const hidden = mount(SelectableCard, {
      props: { label: 'Pro', isSelected: false, renderIndicator: () => null },
      slots: { default: () => 'Pro' },
    })
    expect(hidden.find('.astryx-selectable-card__indicator').exists()).toBe(false)
  })

  it('tracks mouse/pen hover, focus, and DOM index through SelectableCardIndicatorState', async () => {
    const wrapper = mount(SelectableCardGroup, {
      attachTo: document.body,
      props: { label: 'Plans', modelValue: 'a' },
      slots: {
        default: () => [
          h(SelectableCard, {
            value: 'a',
            label: 'A',
            renderIndicator: () => h(SelectableCardIndicatorState, null, {
              default: ({ isHovered, isFocused, index }: { isHovered: boolean, isFocused: boolean, index: number | undefined }) =>
                h('span', { class: 'probe' }, `${index}:${isHovered}:${isFocused}`),
            }),
          }),
          h(SelectableCard, {
            value: 'b',
            label: 'B',
            renderIndicator: () => h(SelectableCardIndicatorState, null, {
              default: ({ index }: { index: number | undefined }) => h('span', { class: 'probe-b' }, `${index}`),
            }),
          }),
        ],
      },
    })
    await Promise.resolve()
    const cardA = wrapper.findAll('.astryx-selectable-card')[0]!
    expect(wrapper.get('.probe').text()).toBe('0:false:false')
    expect(wrapper.get('.probe-b').text()).toBe('1')

    cardA.element.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch', pointerId: 1 }))
    await Promise.resolve()
    expect(wrapper.get('.probe').text()).toBe('0:false:false')

    cardA.element.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse', pointerId: 2 }))
    await nextTick()
    expect(wrapper.get('.probe').text()).toBe('0:true:false')

    const inputA = cardA.get('input')
    await inputA.trigger('focus')
    expect(wrapper.get('.probe').text()).toBe('0:true:true')

    cardA.element.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse', pointerId: 2 }))
    await inputA.trigger('blur')
    expect(wrapper.get('.probe').text()).toBe('0:false:false')
    wrapper.unmount()
  })
})
