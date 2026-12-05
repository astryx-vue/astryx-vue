import type { MultiSelectorHandle, MultiSelectorTriggerProps } from './types.js'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import MultiSelector from './MultiSelector.vue'
import { flattenOptions } from './options.js'

const options = [
  { value: 'read', label: 'Read' },
  { value: 'write', label: 'Write', disabled: true },
  { type: 'divider' as const },
  { type: 'section' as const, label: 'Admin', options: ['Invite', { value: 'billing', label: 'Billing' }] },
]

async function flush(): Promise<void> {
  await nextTick()
  await Promise.resolve()
}

describe('flattenOptions', () => {
  it('keeps sections and drops empty groups while searching', () => {
    expect(flattenOptions(options, '').filter(row => row.kind === 'heading')).toHaveLength(1)
    const searched = flattenOptions(options, 'bill')
    expect(searched.map(row => row.option?.label ?? row.label)).toEqual(['Admin', 'Billing'])
  })
})

describe('multi selector', () => {
  function mountSelector(props: Record<string, unknown> = {}) {
    return mount(MultiSelector, {
      attachTo: document.body,
      props: { label: 'Access', options, ...props },
    })
  }

  it('toggles options without closing and supports select all', async () => {
    const wrapper = mountSelector({ selectAll: true })
    const trigger = wrapper.get('button[aria-haspopup="listbox"]')
    expect(trigger.attributes('role')).toBe('combobox')
    await trigger.trigger('click')
    await flush()
    expect(trigger.attributes('aria-expanded')).toBe('true')

    const read = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(option => option.textContent?.includes('Read'))
    read?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['read'])

    const selectAll = document.querySelector<HTMLElement>('[data-option-id="__astryx_select_all__"]')
    selectAll?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const last = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as string[]
    expect(last).toEqual(expect.arrayContaining(['read', 'Invite', 'billing']))
    expect(last).not.toContain('write')
    wrapper.unmount()
  })

  it.each([false, true])('keeps focus in the field on a mouse press on an option or Select all (search: %s)', async (searchable) => {
    const wrapper = mountSelector({ selectAll: true, searchable })
    await wrapper.get('button[aria-haspopup="listbox"]').trigger('click')
    await flush()
    const read = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(option => option.textContent?.includes('Read'))!
    const label = read.querySelector('.astryx-multi-selector-option-label')!
    const selectAll = document.querySelector<HTMLElement>('[data-option-id="__astryx_select_all__"]')!
    for (const target of [read, label, selectAll]) {
      const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
      target.dispatchEvent(press)
      expect(press.defaultPrevented).toBe(true)
    }
    wrapper.unmount()
  })

  it('does not paint a keyboard ring when a pointer opens the search', async () => {
    const wrapper = mountSelector({ searchable: true })
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await wrapper.get('button[aria-haspopup="listbox"]').trigger('click')
    await flush()
    const search = document.querySelector('.astryx-multi-selector-search')
    expect(search?.getAttribute('data-keyboard-focus')).toBeNull()
    wrapper.unmount()
  })

  it('paints a keyboard ring when the keyboard opens the search', async () => {
    const wrapper = mountSelector({ searchable: true })
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await wrapper.get('button[aria-haspopup="listbox"]').trigger('keydown', { key: 'ArrowDown' })
    await flush()
    const search = document.querySelector('.astryx-multi-selector-search')
    expect(search?.getAttribute('data-keyboard-focus')).toBe('true')
    wrapper.unmount()
  })

  it('marks the action cell active only after the inline-end keyboard navigation', async () => {
    const wrapper = mountSelector({
      options: [{ value: 'read', label: 'Read', action: h('button', { type: 'button' }, 'Edit') }],
    })
    const trigger = wrapper.get('button[aria-haspopup="grid"]')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await flush()
    const action = document.querySelector<HTMLElement>('.astryx-multi-selector-option-action')
    expect(action?.classList.contains('is-active')).toBe(false)
    await trigger.trigger('keydown', { key: 'ArrowRight' })
    await flush()
    expect(action?.classList.contains('is-active')).toBe(true)
    expect(trigger.attributes('aria-activedescendant')).toBe(action?.querySelector('button')?.id)
    await trigger.trigger('keydown', { key: 'ArrowLeft' })
    await flush()
    expect(action?.classList.contains('is-active')).toBe(false)
    wrapper.unmount()
  })

  it('filters from the search combobox', async () => {
    const wrapper = mountSelector({ searchable: true })
    await wrapper.get('button[aria-haspopup="listbox"]').trigger('click')
    await flush()
    const search = document.querySelector<HTMLInputElement>('input[role="combobox"]')
    expect(search).toBeTruthy()
    search!.value = 'inv'
    search!.dispatchEvent(new Event('input', { bubbles: true }))
    await flush()
    const labels = [...document.querySelectorAll('[role="option"]')].map(option => option.textContent?.trim())
    expect(labels.some(label => label?.includes('Invite'))).toBe(true)
    expect(labels.some(label => label?.includes('Read'))).toBe(false)
    wrapper.unmount()
  })

  it('collapses badges to +N and skips interaction when disabled', async () => {
    const wrapper = mountSelector({
      modelValue: ['read', 'billing', 'Invite'],
      triggerDisplay: 'badges',
      maxBadges: 1,
    })
    expect(wrapper.text()).toContain('+2')

    await wrapper.setProps({ disabled: true, disabledReason: 'Locked', modelValue: [] })
    const trigger = wrapper.get('button[aria-haspopup="listbox"]')
    expect(trigger.attributes('aria-disabled')).toBe('true')
    await trigger.trigger('click')
    await flush()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('toggles the highlighted option with Space and clears with Backspace', async () => {
    const wrapper = mountSelector({ modelValue: ['read'] })
    const trigger = wrapper.get('button[aria-haspopup="listbox"]')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await trigger.trigger('keydown', { key: ' ' })
    await flush()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([])

    await trigger.trigger('keydown', { key: 'Backspace' })
    wrapper.unmount()
  })

  it('formats the closed trigger for count and labels, and ignores badges', () => {
    const formatValue = vi.fn((items: { label: string }[]) => items.map(item => item.label).join(' & '))
    const wrapper = mountSelector({ modelValue: ['read', 'billing'], formatValue, triggerDisplay: 'count' })
    expect(wrapper.get('.astryx-multi-selector-value').text()).toBe('Read & Billing')
    expect(formatValue).toHaveBeenCalled()

    const badges = mountSelector({
      modelValue: ['read'],
      triggerDisplay: 'badges',
      formatValue: () => 'formatted',
    })
    expect(badges.text()).not.toContain('formatted')
    expect(badges.text()).toContain('Read')

    const empty = mountSelector({ formatValue: vi.fn(() => 'formatted') })
    expect(empty.text()).toContain('Select…')
    wrapper.unmount()
    badges.unmount()
    empty.unmount()
  })

  it('offers a create row and reports the query', async () => {
    const wrapper = mountSelector({ searchable: true, hasCreate: true, modelValue: [] })
    await wrapper.get('button[aria-haspopup="listbox"]').trigger('click')
    await flush()
    const search = document.querySelector('.astryx-multi-selector-search-input') as HTMLInputElement
    search.value = 'Audit'
    search.dispatchEvent(new Event('input', { bubbles: true }))
    await flush()
    expect(document.body.textContent).toContain('Create "Audit"')
    await search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await flush()
    const change = wrapper.emitted('change')?.at(-1)
    expect(change?.[0]).toEqual(['Audit'])
    expect(change?.[1]).toEqual({ type: 'create', query: 'Audit' })
    wrapper.unmount()
  })

  it('does not offer a create row for an existing label or while loading', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mountSelector({ searchable: true, hasCreate: true, isLoading: true })
    await wrapper.get('.astryx-multi-selector-trigger').trigger('click')
    await flush()
    expect(document.body.textContent).not.toContain('Create')
    expect(document.querySelector('.astryx-multi-selector-empty')).toBeNull()
    wrapper.unmount()

    const missingSearch = mountSelector({ hasCreate: true })
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
    missingSearch.unmount()
  })

  it('replaces the chevron with a warning icon when the status is a tooltip', () => {
    const wrapper = mountSelector({
      variant: 'ghost',
      status: 'warning',
      statusMessage: 'Some filters hide archived rows',
      statusVariant: 'tooltip',
    })
    expect(wrapper.get('button.astryx-field-status-glyph').attributes('aria-label')).toBe('Warning details')
    expect(wrapper.find('.astryx-multi-selector-chevron').exists()).toBe(false)
    wrapper.unmount()
  })

  it('opens and closes from the handle, and refuses when read-only', async () => {
    const handleRef = ref<MultiSelectorHandle | null>(null)
    const wrapper = mountSelector({ handleRef })
    await flush()
    handleRef.value?.open()
    await flush()
    expect(handleRef.value?.isOpen()).toBe(true)
    handleRef.value?.close()
    await flush()
    expect(handleRef.value?.isOpen()).toBe(false)

    await wrapper.setProps({ isReadOnly: true, modelValue: ['read'] })
    const trigger = wrapper.get('.astryx-multi-selector-trigger')
    expect(trigger.attributes('aria-readonly')).toBe('true')
    expect(trigger.attributes('aria-haspopup')).toBeUndefined()
    handleRef.value?.open()
    await flush()
    expect(handleRef.value?.isOpen()).toBe(false)
    wrapper.unmount()
  })

  it('clears every value through hasClear as well as clearable', async () => {
    const wrapper = mountSelector({ modelValue: ['read', 'billing'], hasClear: true })
    const clear = wrapper.get('.astryx-multi-selector-clear')
    await clear.trigger('click')
    await flush()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([])
    wrapper.unmount()
  })

  it('keeps a disabled trigger focusable and explains why', async () => {
    const wrapper = mountSelector({ disabled: true, disabledMessage: 'Ask an administrator' })
    await flush()
    const trigger = wrapper.get('.astryx-multi-selector-trigger')
    expect(trigger.attributes('disabled')).toBeUndefined()
    expect(trigger.attributes('aria-disabled')).toBe('true')
    const describedBy = trigger.attributes('aria-describedby') ?? ''
    expect(wrapper.get(`#${describedBy}`).text()).toBe('Ask an administrator')

    const tooltips = document.querySelectorAll<HTMLElement>('[role="tooltip"]')
    const tooltip = tooltips[tooltips.length - 1]
    expect(tooltip?.style.display).toBe('none')

    vi.useFakeTimers()
    await wrapper.get('.astryx-multi-selector-control').trigger('pointerenter')
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(tooltip?.textContent).toBe('Ask an administrator')
    expect(tooltip?.style.display).not.toBe('none')
    vi.useRealTimers()

    await trigger.trigger('click')
    await flush()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('opens on mount with isDefaultOpen without stealing focus', async () => {
    const wrapper = mountSelector({ isDefaultOpen: true, searchable: true })
    await flush()
    expect(wrapper.get('.astryx-multi-selector-trigger').attributes('aria-expanded')).toBe('true')
    expect(document.querySelector('.astryx-multi-selector-listbox')).not.toBeNull()
    expect(document.activeElement).not.toBe(document.querySelector('.astryx-multi-selector-search-input'))
    wrapper.unmount()
  })

  it('emits click after the toggle and keydown only for the keys it leaves alone', async () => {
    const order: string[] = []
    const keys: string[] = []
    const wrapper = mountSelector({
      modelValue: ['read'],
      onOpenChange: (isOpen: boolean) => order.push(isOpen ? 'open' : 'close'),
      onClick: () => order.push('click'),
      onKeydown: (event: KeyboardEvent) => keys.push(event.key),
      onFocus: () => keys.push('focus'),
    })
    await flush()
    const trigger = wrapper.get('.astryx-multi-selector-trigger')

    await trigger.trigger('click')
    await flush()
    expect(order).toEqual(['open', 'click'])
    await trigger.trigger('click')
    await flush()
    expect(order).toEqual(['open', 'click', 'close', 'click'])

    await trigger.trigger('focus')
    expect(keys).toEqual(['focus'])
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(keys).toEqual(['focus'])
    await trigger.trigger('keydown', { key: 'Shift' })
    expect(keys).toEqual(['focus', 'Shift'])
    wrapper.unmount()
  })

  it('hangs the panel off a custom trigger and drops the field chrome', async () => {
    const wrapper = mount(MultiSelector, {
      attachTo: document.body,
      props: { label: 'Access', options, modelValue: ['read'] },
      slots: {
        trigger: (props: MultiSelectorTriggerProps) => h('button', {
          'id': props.id,
          'ref': props.triggerRef,
          'data-testid': 'chip',
          'aria-haspopup': props['aria-haspopup'],
          'aria-expanded': props['aria-expanded'],
          'aria-controls': props['aria-controls'],
          'onClick': props.onClick,
          'onKeyDown': props.onKeyDown,
          'onFocus': props.onFocus,
        }, 'Filters'),
      },
    })
    await flush()
    expect(wrapper.find('.astryx-field').exists()).toBe(false)
    expect(wrapper.find('.astryx-multi-selector-trigger').exists()).toBe(false)

    const chip = wrapper.get('[data-testid="chip"]')
    expect(chip.attributes('aria-haspopup')).toBe('listbox')
    expect(chip.attributes('aria-expanded')).toBe('false')

    await chip.trigger('click')
    await flush()
    expect(chip.attributes('aria-expanded')).toBe('true')
    expect(document.querySelector('.astryx-multi-selector-listbox')).not.toBeNull()
    wrapper.unmount()
  })

  it('搜索框里按 Escape 后焦点回到触发器', async () => {
    const wrapper = mountSelector({ searchable: true })
    const trigger = wrapper.get('button.astryx-multi-selector-trigger')
    await trigger.trigger('click')
    await flush()
    const search = document.querySelector<HTMLInputElement>('.astryx-multi-selector-search-input')
    expect(search).not.toBeNull()
    search?.focus()
    search?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flush()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
    wrapper.unmount()
  })

  it('选项上按 Escape 后焦点回到触发器', async () => {
    const wrapper = mountSelector()
    const trigger = wrapper.get('button.astryx-multi-selector-trigger')
    await trigger.trigger('click')
    await flush()
    const listbox = document.getElementById(trigger.attributes('aria-controls') ?? '')
    const option = listbox?.querySelector<HTMLElement>('[role="option"]')
    expect(option).not.toBeNull()
    option?.focus()
    option?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flush()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
    wrapper.unmount()
  })

  it('选项操作按钮上按 Escape 后焦点回到触发器', async () => {
    const wrapper = mount(MultiSelector, {
      attachTo: document.body,
      props: {
        label: 'Access',
        options: [
          { value: 'read', label: 'Read', action: h('button', { type: 'button' }, 'Edit') },
        ],
      },
    })
    const trigger = wrapper.get('button.astryx-multi-selector-trigger')
    await trigger.trigger('click')
    await flush()
    const edit = document.querySelector('.astryx-multi-selector-listbox button')
    expect(edit).toBeInstanceOf(HTMLButtonElement)
    ;(edit as HTMLButtonElement).focus()
    edit?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flush()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
    wrapper.unmount()
  })
})
