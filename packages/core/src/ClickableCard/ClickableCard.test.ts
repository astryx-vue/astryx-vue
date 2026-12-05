import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import ClickableCard from './ClickableCard.vue'

const Harness = defineComponent({
  components: { ClickableCard },
  setup() {
    const clicks = ref(0)
    const nested = ref(0)
    return { clicks, nested }
  },
  template: `
    <ClickableCard label="View product" @click="clicks += 1">
      <span data-testid="title">Headphones</span>
      <button type="button" data-testid="cart" @click="nested += 1">Add to cart</button>
    </ClickableCard>
  `,
})

describe('clickable card', () => {
  it('activates from the surface and from the hidden button', async () => {
    const wrapper = mount(Harness)
    await wrapper.get('[data-testid="title"]').trigger('click')
    expect(wrapper.vm.clicks).toBe(1)

    const control = wrapper.get('button[aria-label="View product"]')
    expect(control.classes()).toContain('astryx-visually-hidden')
    await control.trigger('click')
    expect(wrapper.vm.clicks).toBe(2)
  })

  it('leaves nested buttons alone', async () => {
    const wrapper = mount(Harness)
    await wrapper.get('[data-testid="cart"]').trigger('click')
    expect(wrapper.vm.nested).toBe(1)
    expect(wrapper.vm.clicks).toBe(0)
  })

  it('renders a disabled link that keeps its tab stop and stays inert', () => {
    const onClick = vi.fn()
    const wrapper = mount(ClickableCard, {
      attachTo: document.body,
      props: { label: 'Docs', href: '/docs', isDisabled: true, onClick },
      slots: { default: 'Docs' },
    })
    const link = wrapper.get('a')

    expect(link.attributes('aria-disabled')).toBe('true')
    expect(link.attributes('role')).toBe('link')
    expect(link.attributes('tabindex')).toBe('0')
    expect(link.attributes('href')).toBeUndefined()
    expect(wrapper.get('.astryx-card').attributes('data-disabled')).toBe('true')
    expect(wrapper.get('.astryx-card').attributes('data-astryx-pressable')).toBeUndefined()

    ;(link.element as HTMLElement).focus()
    expect(document.activeElement).toBe(link.element)

    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.element.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()

    wrapper.unmount()
  })

  it('keeps a disabled action card focusable and inert', async () => {
    const onClick = vi.fn()
    const wrapper = mount(ClickableCard, {
      attachTo: document.body,
      props: { label: 'Docs', isDisabled: true, onClick },
      slots: { default: 'Docs' },
    })
    const button = wrapper.get('button')

    expect(button.attributes('disabled')).toBeUndefined()
    expect(button.attributes('aria-disabled')).toBe('true')

    ;(button.element as HTMLElement).focus()
    expect(document.activeElement).toBe(button.element)

    for (const key of ['Enter', ' ']) {
      const keydown = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      button.element.dispatchEvent(keydown)
      expect(keydown.defaultPrevented).toBe(true)
    }

    await button.trigger('click')
    expect(onClick).not.toHaveBeenCalled()

    wrapper.unmount()
  })

  it('marks an enabled card as pressable', () => {
    const wrapper = mount(ClickableCard, {
      props: { label: 'Docs' },
      slots: { default: 'Docs' },
    })
    expect(wrapper.get('.astryx-card').attributes('data-astryx-pressable')).toBe('')
  })

  describe('aria-current, aria-describedby, aria-expanded and aria-pressed', () => {
    const ARIA = { 'aria-current': 'page', 'aria-describedby': 'hint', 'aria-expanded': 'true', 'aria-pressed': 'false' }

    it('apply to the hidden button, not to the root, which keeps its other attributes', () => {
      const wrapper = mount(ClickableCard, { props: { label: 'Settings' }, attrs: { ...ARIA, 'data-testid': 'card' } })
      const button = wrapper.get('button[aria-label="Settings"]')
      for (const [name, value] of Object.entries(ARIA)) {
        expect(button.attributes(name)).toBe(value)
        expect(wrapper.get('.astryx-card').attributes(name)).toBeUndefined()
      }
      expect(wrapper.get('.astryx-card').attributes('data-testid')).toBe('card')
    })

    it('apply to the hidden link, which keeps its destination and target', () => {
      const wrapper = mount(ClickableCard, {
        props: { label: 'Settings', href: '/settings', target: '_blank' },
        attrs: { 'aria-current': 'page', 'aria-describedby': 'hint', 'aria-expanded': 'false' },
      })
      const link = wrapper.get('a[aria-label="Settings"]')
      expect(link.attributes('aria-current')).toBe('page')
      expect(link.attributes('aria-describedby')).toBe('hint')
      expect(link.attributes('aria-expanded')).toBe('false')
      expect(link.attributes('href')).toBe('/settings')
      expect(link.attributes('target')).toBe('_blank')
      expect(wrapper.get('.astryx-card').attributes('aria-current')).toBeUndefined()
    })

    it('apply to the hidden control of a disabled card, which stays disabled', () => {
      const wrapper = mount(ClickableCard, { props: { label: 'Toggle', isDisabled: true }, attrs: { 'aria-pressed': 'true' } })
      const button = wrapper.get('button[aria-label="Toggle"]')
      expect(button.attributes('aria-pressed')).toBe('true')
      expect(button.attributes('aria-disabled')).toBe('true')
    })
  })

  it('rings only for its own link or button; a control in its children rings itself', () => {
    const wrapper = mount(Harness)
    expect(wrapper.get('button[aria-label="View product"]').attributes()).toHaveProperty('data-astryx-focus-owner')
    expect(wrapper.get('[data-testid="cart"]').attributes()).not.toHaveProperty('data-astryx-focus-owner')
    const link = mount(ClickableCard, { props: { label: 'Open', href: '/a' }, slots: { default: () => h('span', 'Body') } })
    expect(link.get('a').attributes()).toHaveProperty('data-astryx-focus-owner')
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/clickable-card.css'), 'utf8')
    expect(css).toContain('.astryx-clickable-card:has(> [data-astryx-focus-owner]:focus-visible)')
    expect(css).not.toContain(':focus-within')
  })
})
