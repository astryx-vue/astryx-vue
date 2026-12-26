import type { VueWrapper } from '@vue/test-utils'
import type { SwitchProps } from './types.js'
import { renderToString } from '@vue/server-renderer'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { computeAccessibleDescription, computeAccessibleName } from 'dom-accessibility-api'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick } from 'vue'
import { resetLiveRegionsForTest } from '../composables/testing/resetLiveRegions.js'
import { provideAstryxLocale } from '../locale/index.js'
import Switch from './Switch.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.useRealTimers()
  resetLiveRegionsForTest()
  document.body.innerHTML = ''
})

function renderSwitch(props: Partial<SwitchProps> = {}): VueWrapper<InstanceType<typeof Switch>> {
  const wrapper: VueWrapper<InstanceType<typeof Switch>> = mount(Switch, {
    attachTo: document.body,
    props: {
      'label': 'Notify',
      'modelValue': false,
      'onUpdate:modelValue': (value) => { void wrapper.setProps({ modelValue: value }) },
      ...props,
    },
  })
  return wrapper
}

describe('switch', () => {
  it('toggles v-model and emits change', async () => {
    const wrapper = renderSwitch()
    const input = wrapper.get<HTMLInputElement>('input[type="checkbox"]')
    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(wrapper.emitted('change')?.[0]?.[0]).toBe(true)
    await wrapper.setProps({ modelValue: false })
    expect(input.element.checked).toBe(false)
  })

  it('uses role switch and links to label natively', () => {
    const wrapper = renderSwitch({ id: 'notify' })
    const input = wrapper.get('input')
    expect(input.attributes('role')).toBe('switch')
    expect(input.attributes('aria-checked')).toBe('false')
    expect(input.attributes('aria-labelledby')).toBeUndefined()
    expect(wrapper.get('label').attributes('for')).toBe('notify')
    expect(computeAccessibleName(input.element)).toBe('Notify')
  })

  it('names the switch control from a caller aria-label without forcing aria-labelledby', () => {
    const wrapper = mount(Switch, {
      attachTo: document.body,
      attrs: { 'aria-label': 'Custom' },
      props: { 'label': 'Notifications', 'modelValue': false, 'onUpdate:modelValue': () => {} },
    })
    const input = wrapper.get('input').element
    expect(input.getAttribute('aria-labelledby')).toBeNull()
    expect(computeAccessibleName(input)).toBe('Custom')
  })

  it('keeps component-owned ARIA state over caller attributes', () => {
    const wrapper = mount(Switch, {
      attachTo: document.body,
      attrs: {
        'aria-checked': 'true',
        'aria-disabled': 'false',
        'aria-busy': 'false',
        'aria-invalid': 'false',
        'aria-required': 'false',
      },
      props: {
        'label': 'Notifications',
        'modelValue': false,
        'isDisabled': true,
        'isLoading': true,
        'isRequired': true,
        'status': { type: 'error', message: 'Required' },
        'onUpdate:modelValue': () => {},
      },
    })
    const input = wrapper.get('input')
    expect(input.attributes('aria-checked')).toBe('false')
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(input.attributes('aria-busy')).toBe('true')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-required')).toBe('true')
  })

  it('composes a caller aria-describedby onto the switch control', () => {
    const wrapper = mount({
      render: () => h('div', [
        h('p', { id: 'external-hint' }, 'Applies to every repository'),
        h(Switch, { 'id': 'notifications', 'label': 'Notifications', 'description': 'Sends a daily digest', 'modelValue': false, 'onUpdate:modelValue': () => {}, 'aria-describedby': 'external-hint' }),
      ]),
    }, { attachTo: document.body })
    const input = wrapper.get('input').element
    expect(input.getAttribute('aria-describedby')).toBe('external-hint notifications-description')
    expect(computeAccessibleDescription(input)).toBe('Applies to every repository Sends a daily digest')
    // 引用只落在开关控件上，不落在字段外壳上。
    expect(wrapper.get('.astryx-switch').attributes('aria-describedby')).toBeUndefined()
  })

  it('names the switch control from a caller aria-labelledby', () => {
    const wrapper = mount({
      render: () => h('div', [
        h('span', { id: 'row-title' }, 'Release notes'),
        h(Switch, { 'label': 'Pin Release notes', 'isLabelHidden': true, 'modelValue': false, 'onUpdate:modelValue': () => {}, 'aria-labelledby': 'row-title' }),
      ]),
    }, { attachTo: document.body })
    const input = wrapper.get('input').element
    expect(input.getAttribute('aria-labelledby')).toBe('row-title')
    expect(computeAccessibleName(input)).toBe('Release notes')
    // 引用只落在开关控件上，不落在字段外壳上。
    expect(wrapper.get('.astryx-switch').attributes('aria-labelledby')).toBeUndefined()
  })

  it('blocks toggling when disabled or read-only', async () => {
    const action = vi.fn()
    const wrapper = renderSwitch({ isDisabled: true, changeAction: action })
    const input = wrapper.get('input')
    input.element.click()
    await nextTick()
    expect(action).not.toHaveBeenCalled()
    await wrapper.setProps({ isDisabled: false, isReadOnly: true })
    input.element.click()
    await nextTick()
    expect(action).not.toHaveBeenCalled()
  })

  it('shows a disabled reason tooltip and keeps focusable', async () => {
    const wrapper = renderSwitch({ isDisabled: true, disabledMessage: 'Admin only' })
    const input = wrapper.get('input')
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('readonly')).toBe('')
    expect(input.attributes('aria-disabled')).toBe('true')
    input.element.focus()
    await nextTick()
    expect(document.querySelector('[role="tooltip"]')?.textContent).toBe('Admin only')
  })

  it('forwards focus and blur listeners to the native input', async () => {
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    const wrapper = mount(Switch, {
      attachTo: document.body,
      attrs: { onFocus, onBlur },
      props: { 'label': 'Notify', 'modelValue': false, 'onUpdate:modelValue': () => {} },
    })
    await wrapper.get('input').trigger('focus')
    await wrapper.get('input').trigger('blur')
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('withholds caller pointer and mouse handlers while disabled, keeping focus and blur', async () => {
    const onPointerDown = vi.fn()
    const onMouseDown = vi.fn()
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    const wrapper = mount(Switch, {
      attachTo: document.body,
      attrs: { onPointerDown, onMouseDown, onFocus, onBlur },
      props: { 'label': 'Notify', 'modelValue': false, 'isDisabled': true, 'onUpdate:modelValue': () => {} },
    })
    const input = wrapper.get('input')
    await input.trigger('pointerdown')
    await input.trigger('mousedown')
    await input.trigger('focus')
    await input.trigger('blur')
    expect(onPointerDown).not.toHaveBeenCalled()
    expect(onMouseDown).not.toHaveBeenCalled()
    expect(onFocus).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('给标签加上开关自己的主题目标，忙碌时用当前语言播报', async () => {
    const wrapper = renderSwitch()
    expect(wrapper.get('label').classes()).toEqual(expect.arrayContaining(['astryx-field-label', 'astryx-switch-label']))
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    await wrapper.setProps({ isLoading: true })
    await new Promise(resolve => requestAnimationFrame(resolve))
    expect(document.querySelector('[data-astryx-live-region="polite"]')?.textContent).toBe('Loading')
    wrapper.unmount()

    const Host = defineComponent({
      setup: () => {
        provideAstryxLocale('zh-CN')
        return () => h(Switch, { label: '通知', modelValue: false, isLoading: true })
      },
    })
    mount(Host, { attachTo: document.body })
    await new Promise(resolve => requestAnimationFrame(resolve))
    expect(document.querySelector('[data-astryx-live-region="polite"]')?.textContent).toBe('加载中')
  })

  it('renders server-side with linked IDs', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(Switch, { label: 'Notify', modelValue: true }) }))
    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-checked="true"')
    const id = html.match(/<input[^>]*?\sid="([^"]+)"/)?.[1]
    expect(id).toBeTruthy()
    expect(html).toContain(`for="${id}"`)
  })

  it('keeps a disabled switch focusable, announced, and unable to change', async () => {
    const onChange = vi.fn()
    const wrapper = mount(Switch, {
      attachTo: document.body,
      props: { label: 'Notifications', modelValue: false, isDisabled: true, onChange },
    })
    const input = wrapper.get('input')

    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(input.attributes('form')).toBe('')

    ;(input.element as HTMLInputElement).focus()
    expect(document.activeElement).toBe(input.element)

    await input.setValue(true)
    expect(onChange).not.toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
