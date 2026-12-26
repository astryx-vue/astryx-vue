import type { VNodeArrayChildren } from 'vue'
import type { FieldSlotProps } from './types.js'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import Field from './Field.vue'
import FieldLabel from './FieldLabel.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
})

function mountLabelWithControl(options: { type?: string, isGroupLabel?: boolean, description: () => VNodeArrayChildren }) {
  const onControlClick = vi.fn()
  const wrapper = mount({
    render: () => [
      h('input', { id: 'ctrl', type: options.type ?? 'text', onClick: onControlClick }),
      h(FieldLabel, { label: 'Notify', inputId: 'ctrl', isGroupLabel: options.isGroupLabel }, { description: options.description }),
    ],
  }, { attachTo: document.body })
  return { wrapper, onControlClick, control: document.getElementById('ctrl') as HTMLInputElement }
}

describe('fieldLabel rich description', () => {
  it('renders the description slot in place of the description prop', () => {
    const wrapper = mount(FieldLabel, {
      props: { label: 'Email', inputId: 'email', description: 'Plain text' },
      slots: { description: () => ['Read the ', h('a', { href: '#terms' }, 'terms')] },
    })
    const description = wrapper.get('#email-description')
    expect(description.text()).toBe('Read the terms')
    expect(description.find('a[href="#terms"]').exists()).toBe(true)
    expect(description.element.closest('label')).toBeNull()
  })

  it('does not focus a text input when a link in the description is clicked', async () => {
    const onLinkClick = vi.fn((event: MouseEvent) => event.preventDefault())
    const { wrapper, control } = mountLabelWithControl({ description: () => ['See ', h('a', { href: '#terms', onClick: onLinkClick }, 'terms')] })
    await wrapper.get('a').trigger('click')
    expect(onLinkClick).toHaveBeenCalledTimes(1)
    expect(document.activeElement).not.toBe(control)
  })

  it('does not activate a checkbox when a button in the description is clicked', async () => {
    const onButtonClick = vi.fn()
    const { wrapper, onControlClick, control } = mountLabelWithControl({ type: 'checkbox', description: () => [h('button', { type: 'button', onClick: onButtonClick }, [h('span', 'Learn more')])] })
    await wrapper.get('button span').trigger('click')
    expect(onButtonClick).toHaveBeenCalledTimes(1)
    expect(onControlClick).not.toHaveBeenCalled()
    expect(control.checked).toBe(false)
  })

  it('does not forward a click on a disclosure summary in the description', async () => {
    const { wrapper, onControlClick } = mountLabelWithControl({ type: 'checkbox', description: () => [h('details', [h('summary', 'Why we ask'), 'For receipts'])] })
    await wrapper.get('summary').trigger('click')
    expect(onControlClick).not.toHaveBeenCalled()
  })

  it('still focuses the control when plain text in a rich description is clicked', async () => {
    const { wrapper, control } = mountLabelWithControl({ description: () => [h('strong', 'Required'), ' for receipts'] })
    await wrapper.get('strong').trigger('click')
    expect(document.activeElement).toBe(control)
  })

  it('still activates a checkbox when plain text in a rich description is clicked', async () => {
    const { wrapper, onControlClick } = mountLabelWithControl({ type: 'checkbox', description: () => [h('em', 'Weekly'), ' digest'] })
    await wrapper.get('em').trigger('click')
    expect(onControlClick).toHaveBeenCalledTimes(1)
  })

  it('opens a button control such as a selector trigger when the description is clicked', async () => {
    const onTriggerClick = vi.fn()
    const wrapper = mount({
      render: () => [
        h('button', { id: 'trigger', type: 'button', onClick: onTriggerClick }, 'Pick'),
        h(FieldLabel, { label: 'Fruit', inputId: 'trigger' }, { description: () => ['Pick one'] }),
      ],
    }, { attachTo: document.body })
    await wrapper.get('.astryx-field-description').trigger('click')
    expect(onTriggerClick).toHaveBeenCalledTimes(1)
  })
})

describe('field rich description', () => {
  it('passes the description slot to the label and keeps aria-describedby on the control', () => {
    const wrapper = mount(Field, {
      props: { label: 'Website', inputId: 'site' },
      slots: {
        description: () => ['Must use ', h('a', { href: '#https' }, 'HTTPS')],
        default: (field: FieldSlotProps) => h('input', { 'id': field.inputId, 'aria-describedby': field.describedBy }),
      },
    })
    expect(wrapper.get('input').attributes('aria-describedby')).toBe('site-description')
    expect(wrapper.get('#site-description').text()).toBe('Must use HTTPS')
    expect(wrapper.get('#site-description a').attributes('href')).toBe('#https')
  })

  it('uses a custom description id for the slot', () => {
    const wrapper = mount(Field, {
      props: { label: 'Website', inputId: 'site', descriptionId: 'site-help' },
      slots: {
        description: () => [h('a', { href: '#help' }, 'Help')],
        default: (field: FieldSlotProps) => h('input', { 'id': field.inputId, 'aria-describedby': field.describedBy }),
      },
    })
    expect(wrapper.get('input').attributes('aria-describedby')).toBe('site-help')
    expect(wrapper.find('#site-help a').exists()).toBe(true)
  })

  it('renders a visible description with Text supporting and keeps a plain span when label is hidden', () => {
    const visible = mount(FieldLabel, {
      props: { label: 'Website', inputId: 'site', description: 'Use HTTPS' },
    })
    const visibleDesc = visible.get('#site-description')
    expect(visibleDesc.classes()).toEqual(expect.arrayContaining(['astryx-text', 'astryx-text--type-supporting', 'astryx-text--color-secondary']))
    expect(visibleDesc.attributes('data-pressable-container')).toBe('true')

    const hidden = mount(FieldLabel, {
      props: { label: 'Website', inputId: 'site', description: 'Use HTTPS', isLabelHidden: true },
    })
    const hiddenDesc = hidden.get('#site-description')
    expect(hiddenDesc.element.tagName).toBe('SPAN')
    expect(hiddenDesc.classes()).not.toContain('astryx-text')
    expect(hiddenDesc.attributes('data-pressable-container')).toBe('true')
  })
})
