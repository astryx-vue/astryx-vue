import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { linkComponentKey } from '../LinkProvider/context.js'
import Timestamp from './Timestamp.vue'

enableAutoUnmount(afterEach)

const VALUE = '2026-02-19T17:00:00Z'
const HOURS_AGO = () => Math.floor(Date.now() / 1000) - 7200

beforeEach(() => {
  document.body.innerHTML = ''
})

const RouterLinkStub = defineComponent({
  props: { to: String },
  setup(props, { slots }) {
    return () => h('a', { 'href': props.to, 'data-router': '' }, slots.default?.())
  },
})

describe('timestamp href', () => {
  it('wraps the time in a link that takes the tab stop and opens the hover card on focus', async () => {
    const wrapper = mount(Timestamp, { attachTo: document.body, props: { value: HOURS_AGO(), format: 'relative', href: '/comments/42' } })
    await nextTick()
    const link = wrapper.get('a.astryx-timestamp__link')
    const time = wrapper.get('time')
    expect(link.attributes('href')).toBe('/comments/42')
    expect(link.element.contains(time.element)).toBe(true)
    expect(time.attributes('tabindex')).toBeUndefined()
    expect(time.attributes('datetime')).toBeTruthy()

    ;(link.element as HTMLAnchorElement).focus()
    link.element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await nextTick()
    await nextTick()
    const card = document.querySelector('.astryx-hover-card') as HTMLElement
    expect(card).not.toBeNull()
    expect(link.attributes('aria-controls')).toBe(card.id)
    expect(time.attributes('aria-controls')).toBeUndefined()
  })

  it('renders the link for an absolute timestamp with no hover card', () => {
    const wrapper = mount(Timestamp, { props: { value: VALUE, format: 'date', timezoneID: 'UTC', href: '/revisions/7' } })
    expect(wrapper.get('a.astryx-timestamp__link').attributes('href')).toBe('/revisions/7')
    expect(wrapper.find('.astryx-hover-card__trigger').exists()).toBe(false)
  })

  it('adds noopener noreferrer to a _blank link and keeps the caller rel', () => {
    const wrapper = mount(Timestamp, { props: { value: VALUE, format: 'date', href: 'https://example.com', target: '_blank', rel: 'external' } })
    const link = wrapper.get('a')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('external noopener noreferrer')
  })

  it('renders no link for a destination the navigation rule rejects, and the time keeps its tab stop', async () => {
    const wrapper = mount(Timestamp, { attachTo: document.body, props: { value: HOURS_AGO(), format: 'relative', href: 'javascript:alert(1)' } })
    await nextTick()
    expect(wrapper.find('a').exists()).toBe(false)
    expect(wrapper.get('time').attributes('tabindex')).toBe('0')
  })

  it('keeps event listeners and attributes on the time', async () => {
    const onClick = vi.fn()
    const wrapper = mount(Timestamp, { props: { value: VALUE, format: 'date', href: '/comments/42' }, attrs: { onClick, 'data-testid': 'stamp' } })
    expect(wrapper.get('a').attributes('data-testid')).toBeUndefined()
    const time = wrapper.get('time')
    expect(time.attributes('data-testid')).toBe('stamp')
    await time.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('renders through the LinkProvider component, and `as` wins over it', () => {
    const provided = mount(Timestamp, {
      props: { value: VALUE, format: 'date', href: '/comments/42' },
      global: { provide: { [linkComponentKey as symbol]: RouterLinkStub } },
    })
    expect(provided.get('a[data-router]').attributes('href')).toBe('/comments/42')

    const OwnLink = defineComponent({
      props: { to: String },
      setup(props, { slots }) {
        return () => h('a', { 'href': props.to, 'data-own': '' }, slots.default?.())
      },
    })
    const own = mount(Timestamp, {
      props: { value: VALUE, format: 'date', href: '/comments/42', as: OwnLink },
      global: { provide: { [linkComponentKey as symbol]: RouterLinkStub } },
    })
    expect(own.find('a[data-router]').exists()).toBe(false)
    expect(own.get('a[data-own]').attributes('href')).toBe('/comments/42')
  })

  it('does not open the hover card when a touch or pen tap focuses a linked timestamp', async () => {
    const wrapper = mount(Timestamp, { attachTo: document.body, props: { value: HOURS_AGO(), format: 'relative', href: '/comments/42' } })
    await nextTick()
    const link = wrapper.get('a.astryx-timestamp__link')
    const down = new Event('pointerdown', { bubbles: true })
    Object.defineProperty(down, 'pointerType', { value: 'touch' })
    link.element.dispatchEvent(down)
    link.element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await nextTick()
    await nextTick()
    const card = document.querySelector<HTMLElement>('.astryx-hover-card')
    expect(card == null || card.style.display === 'none').toBe(true)
  })

  it('clears the pending touch mark on pointercancel so a later keyboard Tab still opens the hover card', async () => {
    const wrapper = mount(Timestamp, { attachTo: document.body, props: { value: HOURS_AGO(), format: 'relative', href: '/comments/42' } })
    await nextTick()
    const link = wrapper.get('a.astryx-timestamp__link')
    const down = new Event('pointerdown', { bubbles: true })
    Object.defineProperty(down, 'pointerType', { value: 'touch' })
    link.element.dispatchEvent(down)
    link.element.dispatchEvent(new Event('pointercancel', { bubbles: true }))

    // 真实键盘 Tab 会先触发 keydown 再移焦到链接。
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    ;(link.element as HTMLAnchorElement).focus()
    link.element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await nextTick()
    await nextTick()
    const card = document.querySelector<HTMLElement>('.astryx-hover-card')
    expect(card).not.toBeNull()
    expect(card!.style.display).not.toBe('none')
  })
})
