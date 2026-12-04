import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import Link from './Link.vue'

const RouterLink = defineComponent({
  name: 'RouterLink',
  props: { to: String, href: String },
  setup(props, { slots }) {
    return () => h('a', { 'data-to': props.to, 'href': props.href }, slots.default?.())
  },
})

describe('link', () => {
  it('defaults to the body type and accent color, and lets type pick the text style', () => {
    const body = mount(Link, { props: { href: '/a' }, slots: { default: 'Docs' } })
    expect(body.classes()).toEqual(expect.arrayContaining(['astryx-link--type-body', 'astryx-link--color-accent']))

    const supporting = mount(Link, { props: { href: '/a', type: 'supporting' }, slots: { default: 'Clear all' } })
    expect(supporting.classes()).toContain('astryx-link--type-supporting')
    expect(supporting.classes()).not.toContain('astryx-link--type-body')

    const inherit = mount(Link, { props: { href: '/a', type: 'inherit' }, slots: { default: 'terms' } })
    expect(inherit.classes().some(name => name.startsWith('astryx-link--type-'))).toBe(false)
  })

  it('renders an anchor with href', () => {
    const wrapper = mount(Link, {
      props: {
        href: '/docs',
      },
      slots: {
        default: 'Documentation',
      },
    })

    const anchor = wrapper.find('a')
    expect(anchor.exists()).toBe(true)
    expect(anchor.attributes('href')).toBe('/docs')
    expect(anchor.text()).toBe('Documentation')
  })

  it('renders a button when href is absent', () => {
    const wrapper = mount(Link, {
      slots: {
        default: 'Action',
      },
    })

    const button = wrapper.find('button')
    expect(button.exists()).toBe(true)
    expect(button.text()).toBe('Action')
  })

  it('adds target and rel for external links', () => {
    const wrapper = mount(Link, {
      props: {
        href: 'https://example.com',
        isExternalLink: true,
      },
      slots: {
        default: 'External',
      },
    })

    const anchor = wrapper.find('a')
    expect(anchor.attributes('target')).toBe('_blank')
    expect(anchor.attributes('rel')).toContain('noopener')
    expect(anchor.attributes('rel')).toContain('noreferrer')
    expect(anchor.find('.astryx-link__external').exists()).toBe(true)
  })

  it('applies color and underline classes', () => {
    const wrapper = mount(Link, {
      props: {
        href: '/',
        color: 'secondary',
        hasUnderline: true,
      },
      slots: {
        default: 'Link',
      },
    })

    const anchor = wrapper.find('a')
    expect(anchor.classes()).toContain('astryx-link--color-secondary')
    expect(anchor.classes()).toContain('astryx-link--underlined')
  })

  it('keeps a disabled anchor focusable, announced as a link, and inert', async () => {
    const onClick = vi.fn()
    const ancestorClick = vi.fn()
    const wrapper = mount(defineComponent({
      render: () => h('div', { onClick: ancestorClick }, [
        h(Link, { href: '/', isDisabled: true, onClick }, () => 'Disabled'),
      ]),
    }), { attachTo: document.body })
    const anchor = wrapper.get('a')

    expect(anchor.classes()).toContain('astryx-link--disabled')
    expect(anchor.attributes('aria-disabled')).toBe('true')
    expect(anchor.attributes('role')).toBe('link')
    expect(anchor.attributes('tabindex')).toBe('0')
    expect(anchor.attributes('href')).toBeUndefined()

    ;(anchor.element as HTMLElement).focus()
    expect(document.activeElement).toBe(anchor.element)

    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    anchor.element.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    expect(ancestorClick).not.toHaveBeenCalled()

    wrapper.unmount()
  })

  it('keeps a disabled button fallback focusable and does not activate it', async () => {
    const onClick = vi.fn()
    const onKeydown = vi.fn()
    const ancestorClick = vi.fn()
    const wrapper = mount(defineComponent({
      render: () => h('div', { onClick: ancestorClick }, [
        h(Link, { isDisabled: true, onClick, onKeydown }, () => 'Disabled Action'),
      ]),
    }), { attachTo: document.body })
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
    expect(onKeydown).not.toHaveBeenCalled()

    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    button.element.dispatchEvent(escape)
    expect(escape.defaultPrevented).toBe(false)
    expect(onKeydown).toHaveBeenCalledTimes(1)

    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    button.element.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    expect(ancestorClick).not.toHaveBeenCalled()

    wrapper.unmount()
  })

  it('adds the standalone class and a tooltip', () => {
    const wrapper = mount(Link, {
      attachTo: document.body,
      props: {
        href: 'https://github.com',
        isStandalone: true,
        tooltip: 'Visit our GitHub repository',
      },
      slots: { default: 'GitHub' },
    })

    expect(wrapper.get('a').classes()).toContain('astryx-link--standalone')
    expect(document.body.textContent).toContain('Visit our GitHub repository')
    wrapper.unmount()
  })

  it('renders a custom link and separates the accessible name from the visible text', () => {
    const wrapper = mount(Link, {
      props: {
        as: RouterLink,
        href: '/inbox',
        label: 'Inbox',
        maxLines: 1,
        size: 'sm',
        weight: 'semibold',
      },
      slots: { default: () => h('span', { class: 'i-carbon-email' }) },
    })
    const link = wrapper.get('a')
    expect(link.attributes('href')).toBe('/inbox')
    expect(link.attributes('data-to')).toBe('/inbox')
    expect(link.attributes('aria-label')).toBe('Inbox')
    expect(link.classes()).toContain('astryx-link--size-sm')
    expect(link.classes()).toContain('astryx-link--weight-semibold')
    expect(link.get('.astryx-link__label').classes()).toContain('astryx-link__label--single')
  })

  it('limits the label to the requested number of lines', () => {
    const wrapper = mount(Link, {
      props: { href: '/notes', maxLines: 2 },
      slots: { default: 'Field notes from the harbor survey, including the tide table.' },
    })
    const label = wrapper.get('.astryx-link__label')
    expect(wrapper.get('a').classes()).toContain('astryx-link--lines')
    expect(label.classes()).toContain('astryx-link__label--clamp')
    expect(label.attributes('style')).toContain('--astryx-link-max-lines: 2')
  })

  it('announces that an external link opens in a new tab', () => {
    const wrapper = mount(Link, {
      props: { href: 'https://example.com', isExternalLink: true, newTabLabel: '新标签页' },
      slots: { default: 'Example' },
    })
    expect(wrapper.text()).toContain('新标签页')
    expect(wrapper.get('.astryx-link__external').attributes('aria-hidden')).toBe('true')
  })

  it('forwards referrerPolicy as the referrerpolicy attribute', () => {
    const wrapper = mount(Link, { props: { href: '/docs', referrerPolicy: 'no-referrer' }, slots: { default: 'Docs' } })
    expect(wrapper.get('a').attributes('referrerpolicy')).toBe('no-referrer')

    const plain = mount(Link, { props: { href: '/docs' }, slots: { default: 'Docs' } })
    expect(plain.get('a').attributes('referrerpolicy')).toBeUndefined()
  })

  it('keeps a false download off the DOM and renders a true one as an empty attribute', () => {
    const off = mount(Link, { props: { href: '/report.pdf', download: false }, slots: { default: 'Report' } })
    expect(off.get('a').attributes('download')).toBeUndefined()

    const on = mount(Link, { props: { href: '/report.pdf', download: true }, slots: { default: 'Report' } })
    expect(on.get('a').attributes('download')).toBe('')

    const named = mount(Link, { props: { href: '/report.pdf', download: 'q3.pdf' }, slots: { default: 'Report' } })
    expect(named.get('a').attributes('download')).toBe('q3.pdf')
  })

  it('drops download from a disabled link alongside href', () => {
    const wrapper = mount(Link, {
      props: { href: '/report.pdf', download: true, isDisabled: true },
      slots: { default: 'Report' },
    })
    expect(wrapper.get('a').attributes('download')).toBeUndefined()
    expect(wrapper.get('a').attributes('href')).toBeUndefined()
  })

  it('marks an enabled link as pressable and drops a script destination', () => {
    const enabled = mount(Link, { props: { href: '/docs' }, slots: { default: 'Docs' } })
    expect(enabled.get('a').attributes('data-astryx-pressable')).toBe('')
    expect(enabled.get('a').classes()).toContain('astryx-pressable')

    const blocked = mount(Link, { props: { href: 'javascript:alert(1)' }, slots: { default: 'Bad' } })
    expect(blocked.element.tagName).toBe('A')
    expect(blocked.attributes('href')).toBeUndefined()
    expect(blocked.attributes('data-astryx-pressable')).toBe('')
  })
})

describe('link focus across disablement', () => {
  it('keeps focus when a router link is disabled and enabled again', async () => {
    const wrapper = mount(Link, {
      attachTo: document.body,
      props: { href: '/docs', as: RouterLink },
      slots: { default: 'Docs' },
    })
    ;(document.querySelector<HTMLElement>('a[data-to]'))!.focus()

    await wrapper.setProps({ isDisabled: true })
    await nextTick()
    expect(document.activeElement?.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement?.hasAttribute('data-to')).toBe(false)

    await wrapper.setProps({ isDisabled: false })
    await nextTick()
    expect(document.activeElement?.getAttribute('data-to')).toBe('/docs')
    wrapper.unmount()
  })
})
