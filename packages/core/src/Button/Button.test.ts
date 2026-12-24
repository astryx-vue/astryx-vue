import type { ButtonProps } from './types.js'

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import Icon from '../Icon/Icon.vue'
import Button from './Button.vue'

function createDeferred(): {
  promise: Promise<void>
  reject: (reason?: unknown) => void
  resolve: () => void
} {
  let rejectPromise: (reason?: unknown) => void = () => {}
  let resolvePromise: () => void = () => {}
  const promise = new Promise<void>((resolve, reject) => {
    rejectPromise = reject
    resolvePromise = resolve
  })

  return {
    promise,
    reject: rejectPromise,
    resolve: resolvePromise,
  }
}

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('button', () => {
  it('renders a secondary medium button with a safe native type by default', () => {
    const wrapper = mount(Button, {
      props: {
        label: 'Save changes',
      },
    })

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.text()).toContain('Save changes')
    expect(wrapper.attributes('type')).toBe('button')
  })

  it('maps default, icon, and end content to Vue slots', () => {
    const wrapper = mount(Button, {
      props: {
        label: 'Accessible action',
      },
      slots: {
        default: 'Visible action',
        end: '<span data-testid="end">3</span>',
        icon: '<svg data-testid="icon" />',
      },
    })

    expect(wrapper.text()).toContain('Visible action')
    expect(wrapper.find('[data-testid="icon"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="end"]').exists()).toBe(true)
    expect(wrapper.find('.astryx-button__icon').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.astryx-button__end').attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('aria-label')).toBe('Accessible action')
  })

  it('renders icon-only content with label as its accessible name', () => {
    const wrapper = mount(Button, {
      props: {
        isIconOnly: true,
        label: 'Open settings',
      },
      slots: {
        end: '<span data-testid="end">ignored</span>',
        icon: '<svg data-testid="icon" />',
      },
    })

    expect(wrapper.attributes('aria-label')).toBe('Open settings')
    expect(wrapper.attributes('data-icon-only')).toBe('true')
    expect(wrapper.find('[data-testid="icon"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="end"]').exists()).toBe(false)
    expect(wrapper.find('.astryx-button__label').exists()).toBe(false)
  })

  it('forwards native attributes, class, style, and form properties', () => {
    const wrapper = mount(Button, {
      attrs: {
        'aria-controls': 'dialog',
        'class': 'product-action',
        'data-testid': 'save',
        'id': 'save-button',
        'style': 'margin-top: 4px;',
      },
      props: {
        form: 'settings-form',
        label: 'Save',
        name: 'intent',
        type: 'submit',
        value: 'save',
      },
    })

    expect(wrapper.attributes('aria-controls')).toBe('dialog')
    expect(wrapper.attributes('data-testid')).toBe('save')
    expect(wrapper.attributes('form')).toBe('settings-form')
    expect(wrapper.attributes('id')).toBe('save-button')
    expect(wrapper.attributes('name')).toBe('intent')
    expect(wrapper.attributes('type')).toBe('submit')
    expect(wrapper.attributes('value')).toBe('save')
    expect(wrapper.classes()).toContain('product-action')
    expect(wrapper.attributes('style')).toContain('margin-top: 4px')
  })

  it('reflects variant and size as data attributes, not bare value classes', () => {
    const wrapper = mount(Button, { props: { label: 'Save', variant: 'primary', size: 'sm' } })
    expect(wrapper.classes()).toEqual(['astryx-button'])
    expect(wrapper.attributes('data-variant')).toBe('primary')
    expect(wrapper.attributes('data-size')).toBe('sm')
  })

  it('formats numeric width as pixels and preserves CSS string widths', async () => {
    const wrapper = mount(Button, {
      props: {
        label: 'Continue',
        width: 240,
      },
    })

    expect(wrapper.attributes('style')).toContain('--astryx-button-width: 240px')

    await wrapper.setProps({ width: 'min(100%, 32rem)' })

    expect(wrapper.attributes('style')).toContain('--astryx-button-width: min(100%, 32rem)')
  })

  it('emits click before running clickAction', async () => {
    const order: string[] = []
    const clickAction = vi.fn(() => {
      order.push('action')
    })
    const onClick = vi.fn(() => {
      order.push('click')
    })
    const wrapper = mount(Button, {
      props: {
        clickAction,
        label: 'Run',
        onClick,
      },
    })

    await wrapper.trigger('click')

    expect(order).toEqual(['click', 'action'])
    expect(clickAction).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('lets a click listener prevent clickAction', async () => {
    const clickAction = vi.fn()
    const wrapper = mount(Button, {
      props: {
        clickAction,
        label: 'Run',
        onClick: (event: MouseEvent) => event.preventDefault(),
      },
    })

    await wrapper.trigger('click')

    expect(clickAction).not.toHaveBeenCalled()
  })

  it('sets loading semantics while clickAction is pending and clears them after settle', async () => {
    const deferred = createDeferred()
    const wrapper = mount(Button, {
      props: {
        clickAction: () => deferred.promise,
        label: 'Save',
      },
    })

    await wrapper.trigger('click')

    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    expect(wrapper.attributes('data-delay-spinner')).toBe('true')
    expect(wrapper.find('.astryx-button__spinner').exists()).toBe(true)
    expect(wrapper.find('.astryx-button__content').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.astryx-visually-hidden').text()).toBe('Loading')

    deferred.resolve()
    await flushPromises()

    expect(wrapper.attributes('aria-busy')).toBeUndefined()
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBeUndefined()
    expect(wrapper.find('.astryx-button__spinner').exists()).toBe(false)
    expect(wrapper.find('.astryx-visually-hidden').text()).toBe('')
  })

  it('deduplicates same-tick clicks for a non-interruptible action', async () => {
    const deferred = createDeferred()
    const clickAction = vi.fn(() => deferred.promise)
    const wrapper = mount(Button, {
      props: {
        clickAction,
        label: 'Pay',
      },
    })
    const firstClick = new MouseEvent('click', { bubbles: true, cancelable: true })
    const secondClick = new MouseEvent('click', { bubbles: true, cancelable: true })

    wrapper.element.dispatchEvent(firstClick)
    wrapper.element.dispatchEvent(secondClick)

    expect(clickAction).toHaveBeenCalledTimes(1)
    expect(secondClick.defaultPrevented).toBe(true)

    deferred.resolve()
    await flushPromises()
  })

  it('allows interruptible actions to overlap and stays busy until all settle', async () => {
    const first = createDeferred()
    const second = createDeferred()
    const actions = [first, second]
    const clickAction = vi.fn(() => actions.shift()?.promise ?? Promise.resolve())
    const wrapper = mount(Button, {
      props: {
        clickAction,
        isInterruptible: true,
        label: 'Toggle',
      },
    })

    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    await nextTick()

    expect(clickAction).toHaveBeenCalledTimes(2)
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.attributes('disabled')).toBeUndefined()

    first.resolve()
    await flushPromises()
    expect(wrapper.attributes('aria-busy')).toBe('true')

    second.resolve()
    await flushPromises()
    expect(wrapper.attributes('aria-busy')).toBeUndefined()
  })

  it('renders explicit loading immediately unless it is interruptible', async () => {
    const wrapper = mount(Button, {
      props: {
        isLoading: true,
        label: 'Submit',
      },
    })

    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.attributes('data-delay-spinner')).toBeUndefined()
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')

    await wrapper.setProps({ isInterruptible: true })

    expect(wrapper.attributes('data-delay-spinner')).toBe('true')
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBeUndefined()
  })

  it('uses the localized loadingLabel in both status regions', async () => {
    const wrapper = mount(Button, {
      props: {
        isLoading: true,
        label: 'Save',
        loadingLabel: '正在保存',
      },
    })

    expect(wrapper.find('.astryx-button__spinner').attributes('aria-label')).toBe('正在保存')

    await new Promise(resolve => requestAnimationFrame(resolve))
    await nextTick()

    expect(wrapper.find('.astryx-visually-hidden').text()).toBe('正在保存')
  })

  it('mounts the loading live region empty, then fills it with the loading label', async () => {
    const wrapper = mount(Button, {
      props: {
        isLoading: true,
        label: 'Save',
        loadingLabel: '正在保存',
      },
    })

    expect(wrapper.find('.astryx-visually-hidden').text()).toBe('')

    await new Promise(resolve => requestAnimationFrame(resolve))
    await nextTick()

    expect(wrapper.find('.astryx-visually-hidden').text()).toBe('正在保存')
  })

  it('keeps a busy-only button focusable and does not fire its action', async () => {
    const clickAction = vi.fn()
    const onClick = vi.fn()
    const wrapper = mount(Button, {
      attachTo: document.body,
      props: {
        clickAction,
        isLoading: true,
        label: 'Save',
        onClick,
      },
    })

    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')

    ;(wrapper.element as HTMLElement).focus()
    expect(document.activeElement).toBe(wrapper.element)

    await wrapper.trigger('click')

    expect(onClick).not.toHaveBeenCalled()
    expect(clickAction).not.toHaveBeenCalled()
  })

  it('keeps a click on a busy-only button from reaching an ancestor handler', async () => {
    const ancestorClick = vi.fn()
    const wrapper = mount({
      render: () => h('div', { onClick: ancestorClick }, [
        h(Button, { isLoading: true, label: 'Save' }),
      ]),
    })

    await wrapper.find('button').trigger('click')

    expect(ancestorClick).not.toHaveBeenCalled()
  })

  it('suppresses Enter and Space while busy-only, but passes other keys through', async () => {
    const onKeydown = vi.fn()
    const wrapper = mount(Button, {
      attrs: { onKeydown },
      props: {
        isLoading: true,
        label: 'Save',
      },
    })

    await wrapper.trigger('keydown', { key: 'Enter' })
    await wrapper.trigger('keydown', { key: ' ' })
    expect(onKeydown).not.toHaveBeenCalled()

    await wrapper.trigger('keydown', { key: 'Escape' })
    expect(onKeydown).toHaveBeenCalledTimes(1)
  })

  it('never renders native disabled: isDisabled uses aria-disabled, even while loading', () => {
    const disabled = mount(Button, {
      props: { isDisabled: true, label: 'Save' },
    })
    expect(disabled.attributes('disabled')).toBeUndefined()
    expect(disabled.attributes('aria-disabled')).toBe('true')

    const disabledAndLoading = mount(Button, {
      props: { isDisabled: true, isLoading: true, label: 'Save' },
    })
    expect(disabledAndLoading.attributes('disabled')).toBeUndefined()
    expect(disabledAndLoading.attributes('aria-disabled')).toBe('true')
  })

  it('stays in the Tab order and keeps focus when it becomes disabled', async () => {
    const wrapper = mount(Button, { attachTo: document.body, props: { label: 'Save' } })
    const button = wrapper.element as HTMLButtonElement
    button.focus()
    expect(document.activeElement).toBe(button)

    await wrapper.setProps({ isDisabled: true })

    expect(button.disabled).toBe(false)
    expect(button.getAttribute('tabindex')).toBeNull()
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(button)
    wrapper.unmount()
  })

  it('cancels Enter and Space while disabled but passes other keys to the caller', async () => {
    const onKeydown = vi.fn()
    const wrapper = mount(Button, { attrs: { onKeydown }, props: { isDisabled: true, label: 'Save' } })

    for (const key of ['Enter', ' ']) {
      const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key })
      wrapper.element.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    expect(onKeydown).not.toHaveBeenCalled()

    await wrapper.trigger('keydown', { key: 'Escape' })
    expect(onKeydown).toHaveBeenCalledTimes(1)
  })

  it('withholds the name of a disabled submit button and never submits its form', async () => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault())
    const wrapper = mount(defineComponent({
      render: () => h('form', { onSubmit }, [
        h(Button, { isDisabled: true, label: 'Send', name: 'intent', type: 'submit', value: 'send' }),
      ]),
    }), { attachTo: document.body })
    await nextTick()
    const button = wrapper.get('button')

    expect(button.attributes('name')).toBeUndefined()
    expect(button.attributes('type')).toBe('submit')
    await button.trigger('click')
    expect(onSubmit).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('suppresses click and clickAction when disabled', async () => {
    const clickAction = vi.fn()
    const onClick = vi.fn()
    const wrapper = mount(Button, {
      props: {
        clickAction,
        isDisabled: true,
        label: 'Delete',
        onClick,
      },
    })

    await wrapper.trigger('click')

    expect(clickAction).not.toHaveBeenCalled()
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps a disabled tooltip button focusable while suppressing activation', async () => {
    const onClick = vi.fn()
    const onKeydown = vi.fn()
    const wrapper = mount(Button, {
      attrs: {
        onKeydown,
      },
      props: {
        isDisabled: true,
        label: 'Unavailable action',
        onClick,
        tooltip: 'Requires permission',
      },
    })

    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')

    await wrapper.trigger('click')
    await wrapper.trigger('keydown', { key: 'Enter' })
    await wrapper.trigger('keydown', { key: 'Escape' })

    expect(onClick).not.toHaveBeenCalled()
    expect(onKeydown).toHaveBeenCalledTimes(1)
  })

  it('opens a tooltip after the hover delay and composes aria-describedby', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Button, {
      attrs: {
        'aria-describedby': 'existing-description',
      },
      attachTo: document.body,
      props: {
        label: 'More information',
        tooltip: 'Additional context',
      },
    })

    expect(wrapper.attributes('aria-describedby')).toContain('existing-description')
    expect(wrapper.attributes('aria-describedby')).toContain('astryx-button-tooltip-')

    await wrapper.trigger('pointerenter')
    vi.advanceTimersByTime(199)
    await nextTick()
    expect(document.body.querySelector<HTMLElement>('[role="tooltip"]')?.style.display).toBe('none')

    vi.advanceTimersByTime(1)
    await nextTick()

    const tooltip = document.body.querySelector<HTMLElement>('[role="tooltip"]')
    expect(tooltip?.textContent).toBe('Additional context')
    expect(tooltip?.style.display).not.toBe('none')

    wrapper.unmount()
  })

  it('treats an empty tooltip as absent', () => {
    const wrapper = mount(Button, {
      props: {
        isDisabled: true,
        label: 'Unavailable',
        tooltip: '',
      },
    })

    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-describedby')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('adds no description when the tooltip repeats the accessible name', () => {
    const iconOnly = mount(Button, {
      attachTo: document.body,
      props: { isIconOnly: true, label: 'Settings', tooltip: ' Settings ' },
    })
    const labelled = mount(Button, {
      attachTo: document.body,
      attrs: { 'aria-describedby': 'existing-description' },
      props: { label: 'Save', tooltip: 'Save' },
    })
    const callerName = mount(Button, {
      attachTo: document.body,
      attrs: { 'aria-label': 'Close dialog' },
      props: { label: 'Close', tooltip: 'Close dialog' },
    })

    expect(iconOnly.attributes('aria-label')).toBe('Settings')
    expect(iconOnly.attributes('aria-describedby')).toBeUndefined()
    // 调用方自己的描述照样保留，只是不再挂提示。
    expect(labelled.attributes('aria-describedby')).toBe('existing-description')
    expect(callerName.attributes('aria-describedby')).toBeUndefined()

    iconOnly.unmount()
    labelled.unmount()
    callerName.unmount()
  })

  it('still describes the button when aria-labelledby names it from elsewhere', () => {
    const wrapper = mount(Button, {
      attrs: { 'aria-labelledby': 'external-name' },
      props: { label: 'Save', tooltip: 'Save' },
    })

    expect(wrapper.attributes('aria-describedby')).toContain('astryx-button-tooltip-')
  })

  it('renders a disabled submit or reset button as a plain button until it mounts', async () => {
    const { renderToString } = await import('@vue/server-renderer')
    const { createSSRApp } = await import('vue')
    const render = (props: ButtonProps) => renderToString(createSSRApp(() => h(Button, props)))

    // 带提示的禁用按钮和忙碌按钮用 aria-disabled，没有原生 disabled 挡住表单提交。
    const tooltipSubmit = await render({ isDisabled: true, label: 'Send', tooltip: 'Fill in the form first', type: 'submit' })
    const busyReset = await render({ isLoading: true, label: 'Reset', type: 'reset' })
    const enabledSubmit = await render({ label: 'Send', type: 'submit' })

    expect(tooltipSubmit).toContain('type="button"')
    expect(tooltipSubmit).toContain('aria-disabled="true"')
    expect(busyReset).toContain('type="button"')
    expect(enabledSubmit).toContain('type="submit"')

    const mounted = mount(Button, {
      props: { isDisabled: true, label: 'Send', tooltip: 'Fill in the form first', type: 'submit' },
    })
    await nextTick()
    expect(mounted.attributes('type')).toBe('submit')
  })

  it('hydrates a busy submit button without a mismatch, then restores its type', async () => {
    const { renderToString } = await import('@vue/server-renderer')
    const { createSSRApp } = await import('vue')
    const Host = defineComponent({
      render: () => h(Button, { isLoading: true, label: 'Send', type: 'submit' }),
    })
    const html = await renderToString(createSSRApp(Host))
    expect(html).toContain('type="button"')
    document.body.innerHTML = `<div id="app">${html}</div>`

    const problems: unknown[] = []
    const app = createSSRApp(Host)
    app.config.warnHandler = message => problems.push(message)
    app.config.errorHandler = error => problems.push(error)
    app.mount('#app')
    await nextTick()

    expect(problems).toEqual([])
    expect(document.querySelector('button')?.getAttribute('type')).toBe('submit')
    app.unmount()
  })

  it('renders href as a native anchor with link attributes', () => {
    const wrapper = mount(Button, {
      props: {
        href: '/settings',
        label: 'Settings',
        rel: 'noreferrer',
        target: '_blank',
      },
    })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/settings')
    expect(wrapper.attributes('rel')).toBe('noreferrer')
    expect(wrapper.attributes('target')).toBe('_blank')
    expect(wrapper.attributes('type')).toBeUndefined()
  })

  it('passes href and to to a custom Vue link component', () => {
    const RouterLink = defineComponent({
      inheritAttrs: false,
      props: {
        href: String,
        to: String,
      },
      setup(linkProps, { attrs, slots: linkSlots }) {
        return () => h('a', {
          ...attrs,
          'data-to': linkProps.to,
          'href': linkProps.href,
        }, linkSlots.default?.())
      },
    })
    const wrapper = mount(Button, {
      props: {
        as: RouterLink,
        href: '/account',
        label: 'Account',
      },
    })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/account')
    expect(wrapper.attributes('data-to')).toBe('/account')
  })

  it('exposes the link element as element in link mode and the button otherwise', async () => {
    const CustomLink = defineComponent({
      setup(_, { slots: linkSlots }) {
        return () => h('a', { 'data-custom-link': '' }, linkSlots.default?.())
      },
    })
    const anchor = mount(Button, { props: { href: '/docs', label: 'Docs' } })
    const custom = mount(Button, { props: { as: CustomLink, href: '/docs', label: 'Docs' } })

    expect(anchor.vm.element).toBe(anchor.element)
    expect(anchor.vm.element?.tagName).toBe('A')
    expect(custom.vm.element).toBe(custom.element)
    expect(custom.vm.element?.hasAttribute('data-custom-link')).toBe(true)

    await anchor.setProps({ isDisabled: true })
    expect(anchor.vm.element?.tagName).toBe('BUTTON')
  })

  it('keeps a busy-only href button an anchor and focusable without navigating', async () => {
    const onKeydown = vi.fn()
    const wrapper = mount(Button, {
      attachTo: document.body,
      attrs: { onKeydown },
      props: { href: '/docs', isLoading: true, label: 'Docs' },
    })
    const link = wrapper.find('a')

    expect(link.attributes('href')).toBe('/docs')
    expect(link.attributes('aria-busy')).toBe('true')
    expect(link.attributes('aria-disabled')).toBe('true')
    expect(link.attributes('disabled')).toBeUndefined()

    ;(link.element as HTMLElement).focus()
    expect(document.activeElement).toBe(link.element)

    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)

    await link.trigger('keydown', { key: 'Enter' })
    expect(onKeydown).not.toHaveBeenCalled()

    await link.trigger('keydown', { key: 'Escape' })
    expect(onKeydown).toHaveBeenCalledTimes(1)
  })

  it('keeps a click on a busy-only anchor from reaching an ancestor handler', async () => {
    const ancestorClick = vi.fn()
    const wrapper = mount({
      render: () => h('div', { onClick: ancestorClick }, [
        h(Button, { href: '/docs', isLoading: true, label: 'Docs' }),
      ]),
    })

    await wrapper.find('a').trigger('click')

    expect(ancestorClick).not.toHaveBeenCalled()
  })

  it('falls back to a real button when a link action is disabled', () => {
    const wrapper = mount(Button, {
      props: {
        href: '/danger',
        isDisabled: true,
        label: 'Delete',
      },
    })

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('href')).toBeUndefined()
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('reacts when a link becomes disabled and enabled again', async () => {
    const wrapper = mount(Button, {
      props: {
        href: '/docs',
        label: 'Docs',
      },
    })

    expect(wrapper.element.tagName).toBe('A')

    await wrapper.setProps({ isDisabled: true })
    expect(wrapper.element.tagName).toBe('BUTTON')

    await wrapper.setProps({ isDisabled: false })
    expect(wrapper.element.tagName).toBe('A')
  })

  it('marks the button for the touch press model and sizes an unsized icon', () => {
    const wrapper = mount(Button, {
      props: { label: 'Save' },
      slots: { icon: () => h(Icon, { icon: 'search' }) },
    })

    expect(wrapper.attributes('data-astryx-pressable')).toBe('')
    expect(wrapper.get('.astryx-icon').attributes('data-size')).toBe('sm')
  })

  it('refuses a javascript href instead of handing it to the browser', () => {
    const wrapper = mount(Button, {
      props: { href: 'javascript:alert(1)', label: 'Run' },
    })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBeUndefined()
  })

  it.each(['true', 'false', 'mixed'] as const)('reflects aria-pressed="%s" as data-is-pressed', (pressed) => {
    const wrapper = mount(Button, {
      props: { label: 'Toggle' },
      attrs: { 'aria-pressed': pressed },
    })
    expect(wrapper.attributes('data-is-pressed')).toBe(pressed)
  })

  it('omits data-is-pressed when aria-pressed is not provided', () => {
    const wrapper = mount(Button, { props: { label: 'Save' } })
    expect(wrapper.attributes('data-is-pressed')).toBeUndefined()
  })
})
