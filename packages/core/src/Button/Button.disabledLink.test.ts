import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import Banner from '../Banner/Banner.vue'
import { linkComponentKey } from '../LinkProvider/context.js'
import * as platform from '../utils/isApplePlatform.js'
import Button from './Button.vue'
import ButtonTooltipInName from './ButtonTooltipInName.vue'

enableAutoUnmount(afterEach)

const RouterLink = defineComponent({
  props: { to: String },
  setup: (props, { slots, attrs }) => () => h('a', { ...attrs, 'data-router': '', 'href': props.to }, slots.default?.()),
})

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../styles/button.css'), 'utf8')

describe('button disabled link', () => {
  it('keeps focus when a router link Button is disabled and enabled again', async () => {
    const wrapper = mount(Button, {
      attachTo: document.body,
      props: { label: 'Docs', href: '/docs' },
      global: { provide: { [linkComponentKey as symbol]: RouterLink } },
    })
    ;(document.querySelector<HTMLElement>('a[data-router]'))!.focus()

    await wrapper.setProps({ isDisabled: true })
    await nextTick()
    expect(document.activeElement?.tagName).toBe('BUTTON')
    expect(document.activeElement?.getAttribute('aria-disabled')).toBe('true')

    await wrapper.setProps({ isDisabled: false })
    await nextTick()
    expect(document.activeElement?.hasAttribute('data-router')).toBe(true)
  })

  it('does not take focus from elsewhere when it swaps', async () => {
    const outside = document.body.appendChild(document.createElement('button'))
    const wrapper = mount(Button, { attachTo: document.body, props: { label: 'Docs', href: '/docs' } })
    outside.focus()
    await wrapper.setProps({ isDisabled: true })
    await nextTick()
    expect(document.activeElement).toBe(outside)
    outside.remove()
  })

  it('hands a truly disabled Button none of the caller listeners but focus and blur', async () => {
    const onPointerdown = vi.fn()
    const onKeyup = vi.fn()
    const onFocus = vi.fn()
    const wrapper = mount(Button, {
      attachTo: document.body,
      props: { label: 'Save', isDisabled: true },
      attrs: { onPointerdown, onKeyup, onFocus },
    })
    await wrapper.trigger('pointerdown')
    await wrapper.trigger('keyup', { key: 'Escape' })
    ;(wrapper.element as HTMLElement).focus()
    expect(onPointerdown).not.toHaveBeenCalled()
    expect(onKeyup).not.toHaveBeenCalled()
    expect(onFocus).toHaveBeenCalledOnce()

    await wrapper.setProps({ isDisabled: false })
    await wrapper.trigger('pointerdown')
    expect(onPointerdown).toHaveBeenCalledOnce()
  })

  it('keeps a busy Button\'s caller listeners', async () => {
    const onKeyup = vi.fn()
    const wrapper = mount(Button, { props: { label: 'Save', isLoading: true }, attrs: { onKeyup } })
    await wrapper.trigger('keyup', { key: 'Escape' })
    expect(onKeyup).toHaveBeenCalledOnce()
  })
})

describe('button held Enter', () => {
  it('cancels each auto-repeated Enter after the caller sees it, so a held Enter is one press', () => {
    const onKeydown = vi.fn()
    const wrapper = mount(Button, { props: { label: 'Toggle' }, attrs: { onKeydown } })
    const first = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    const repeat = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true })
    wrapper.element.dispatchEvent(first)
    wrapper.element.dispatchEvent(repeat)
    expect(first.defaultPrevented).toBe(false)
    expect(repeat.defaultPrevented).toBe(true)
    expect(onKeydown).toHaveBeenCalledTimes(2)
  })
})

describe('button busy link', () => {
  function click(init: MouseEventInit): MouseEvent {
    return new MouseEvent('click', { bubbles: true, cancelable: true, ...init })
  }

  it.each([
    ['Command on Apple platforms', true, { metaKey: true }],
    ['Control elsewhere', false, { ctrlKey: true }],
  ])('lets the new-tab click (%s) keep its default, and hides it from the caller and ancestors', (_, isApple, init) => {
    vi.spyOn(platform, 'isApplePlatform').mockReturnValue(isApple)
    const onClick = vi.fn()
    const onAncestorClick = vi.fn()
    const wrapper = mount(defineComponent({
      render: () => h('div', { onClick: onAncestorClick }, [h(Button, { label: 'Docs', href: '/docs', isLoading: true, onClick })]),
    }))
    const link = wrapper.get('a').element
    const newTab = click(init)
    link.dispatchEvent(newTab)
    expect(newTab.defaultPrevented).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
    expect(onAncestorClick).not.toHaveBeenCalled()

    const plain = click({})
    link.dispatchEvent(plain)
    expect(plain.defaultPrevented).toBe(true)
    vi.restoreAllMocks()
  })

  it('keeps the other platform\'s modifier click cancelled while busy', () => {
    vi.spyOn(platform, 'isApplePlatform').mockReturnValue(false)
    const wrapper = mount(Button, { props: { label: 'Docs', href: '/docs', isLoading: true } })
    const metaClick = click({ metaKey: true })
    wrapper.element.dispatchEvent(metaClick)
    expect(metaClick.defaultPrevented).toBe(true)
    vi.restoreAllMocks()
  })
})

describe('button tooltip and press scale', () => {
  it('adds no description for a tooltip that an internal name already contains', () => {
    const wrapper = mount(ButtonTooltipInName, { slots: { default: () => h(Button, { label: 'Clear Name', tooltip: 'Clear' }) } })
    expect(wrapper.get('button').attributes('aria-describedby')).toBeUndefined()
    const outside = mount(Button, { props: { label: 'Clear Name', tooltip: 'Clear' } })
    expect(outside.attributes('aria-describedby')).toBeTruthy()
  })

  it('leaves the Banner dismiss tooltip out of its description', () => {
    const wrapper = mount(Banner, { props: { status: 'info', title: 'Saved', isDismissable: true } })
    expect(wrapper.get('button').attributes('aria-describedby')).toBeUndefined()
  })

  it('scales a press by a factor an open popover can set to 1 on its anchor', () => {
    expect(css).toMatch(/\.astryx-button \{[^}]*--_astryx-press-scale: initial;/)
    expect(css.match(/transform: scale\(var\(--_astryx-press-scale, 0\.98\)\);/g)).toHaveLength(2)
    expect(css).not.toMatch(/transform: scale\(0\.98\)/)
  })
})
