import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import StatusDot from './StatusDot.vue'

const Mark = defineComponent({
  setup() {
    return () => h('svg', { class: 'mark' })
  },
})

describe('statusDot', () => {
  it('renders a span with role img and aria-label', () => {
    const wrapper = mount(StatusDot, {
      props: {
        label: 'Online',
        variant: 'success',
      },
    })

    const dot = wrapper.find('.astryx-status-dot')
    expect(dot.exists()).toBe(true)
    expect(dot.element.tagName).toBe('SPAN')
    expect(dot.attributes('role')).toBe('img')
    expect(dot.attributes('aria-label')).toBe('Online')
    expect(dot.attributes('data-variant')).toBe('success')
  })

  it('defaults to neutral variant', () => {
    const wrapper = mount(StatusDot, {
      props: {
        label: 'Offline',
      },
    })

    expect(wrapper.find('.astryx-status-dot').attributes('data-variant')).toBe('neutral')
  })

  it('applies pulsing class when isPulsing is true', () => {
    const wrapper = mount(StatusDot, {
      props: {
        label: 'Live',
        isPulsing: true,
      },
    })

    expect(wrapper.find('.astryx-status-dot').classes()).toContain('astryx-status-dot--pulsing')
  })

  it('renders a caller supplied icon inside the dot, hidden from screen readers', () => {
    const wrapper = mount(StatusDot, {
      props: { label: 'Online', variant: 'success' },
      slots: { icon: '<svg class="mark" />' },
    })

    const icon = wrapper.get('.astryx-status-dot__icon')
    expect(icon.attributes('aria-hidden')).toBe('true')
    expect(icon.find('.mark').exists()).toBe(true)
    expect(wrapper.get('.astryx-status-dot').attributes('aria-label')).toBe('Online')
  })

  it('draws an icon prop inside the dot without renaming it', () => {
    const wrapper = mount(StatusDot, {
      props: { label: 'Verified', variant: 'success', icon: Mark },
    })
    const icon = wrapper.get('.astryx-status-dot__icon')
    expect(icon.attributes('aria-hidden')).toBe('true')
    expect(icon.find('.mark').exists()).toBe(true)
    expect(wrapper.get('.astryx-status-dot').attributes('aria-label')).toBe('Verified')
  })

  it('wraps the dot in a tooltip when tooltip text is given and makes a standalone dot focusable', async () => {
    const wrapper = mount(StatusDot, {
      attachTo: document.body,
      props: { label: 'Degraded', tooltip: 'Degraded service', variant: 'warning' },
    })
    const dot = wrapper.get('.astryx-status-dot')
    expect(dot.attributes('tabindex')).toBe('0')

    await dot.trigger('mouseenter')
    await dot.trigger('mousemove')
    await new Promise(resolve => setTimeout(resolve, 50))
    expect(document.body.textContent).toContain('Degraded service')
    wrapper.unmount()
  })

  it('drops the focus stop and appends tooltip text inside an interactive control', async () => {
    const Host = defineComponent({
      setup() {
        return () => h('button', { type: 'button' }, [
          h(StatusDot, { label: 'Online', tooltip: 'Connected to EU', variant: 'success' }),
          'Status',
        ])
      },
    })
    const wrapper = mount(Host, { attachTo: document.body })
    await wrapper.vm.$nextTick()
    const dot = wrapper.get('.astryx-status-dot')
    expect(dot.attributes('tabindex')).toBeUndefined()
    expect(dot.classes()).toContain('astryx-status-dot--hosted')
    expect(wrapper.text()).toContain('Connected to EU')
    wrapper.unmount()
  })
})
