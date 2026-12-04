import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { computed, defineComponent, ref } from 'vue'
import SelectableCard from './SelectableCard.vue'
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
    return mount(SelectableCard, {
      attachTo: document.body,
      props: { label: 'Pro', isSelected, ...extra },
      slots: { default: 'Pro' },
      global: {
        provide: { [selectableCardInputKey as symbol]: computed(() => ({ type: 'radio' as const, name: 'plan', value: 'pro' })) },
      },
    })
  }

  it('renders a native radio carrying the group name and value', () => {
    const wrapper = radioCard(true)
    const input = wrapper.get('input')
    expect(input.attributes('type')).toBe('radio')
    expect(input.attributes('name')).toBe('plan')
    expect(input.attributes('value')).toBe('pro')
    expect(input.attributes('form')).toBe('')
    expect((input.element as HTMLInputElement).checked).toBe(true)
    wrapper.unmount()
  })

  it('selects on click or Enter and never deselects itself', async () => {
    const selected = radioCard(true)
    await selected.get('.astryx-card').trigger('click')
    await selected.get('input').trigger('keydown', { key: 'Enter' })
    expect(selected.emitted('change')).toBeUndefined()
    selected.unmount()

    const idle = radioCard(false)
    await idle.get('input').trigger('keydown', { key: 'Enter' })
    expect(idle.emitted('change')).toEqual([[true]])
    idle.unmount()
  })

  it('keeps a disabled radio card focusable and unselectable', async () => {
    const wrapper = radioCard(false, { isDisabled: true })
    const input = wrapper.get('input')
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(input.attributes('disabled')).toBeUndefined()
    await wrapper.get('.astryx-card').trigger('click')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('change')).toBeUndefined()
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
