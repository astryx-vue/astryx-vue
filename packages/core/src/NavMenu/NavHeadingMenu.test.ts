import type { NavMenuFocusRequest } from './context.js'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, watch } from 'vue'
import { navMenuFocusKey } from './context.js'
import NavHeadingMenu from './NavHeadingMenu.vue'
import NavHeadingMenuItem from './NavHeadingMenuItem.vue'

const RouterLink = defineComponent({
  name: 'RouterLink',
  props: { to: String, href: String },
  setup(props, { slots }) {
    return () => h('a', { 'data-to': props.to, 'href': props.href }, slots.default?.())
  },
})

describe('nav heading menu', () => {
  it('renders a menu and skips a disabled item', async () => {
    const onClick = vi.fn()
    const wrapper = mount(NavHeadingMenu, {
      attachTo: document.body,
      props: { minWidth: 280, size: 'lg' },
      slots: {
        default: () => [
          h(NavHeadingMenuItem, { label: 'Dashboard', href: '/dashboard' }),
          h(NavHeadingMenuItem, { description: 'View metrics', label: 'Analytics', onClick }),
          h(NavHeadingMenuItem, { isDisabled: true, label: 'Archived', onClick }),
        ],
      },
    })

    const menu = wrapper.get('[role="menu"]')
    expect(menu.classes()).toContain('astryx-nav-menu--lg')
    expect(menu.attributes('style')).toContain('280px')
    const items = wrapper.findAll('[role="menuitem"]')
    expect(items).toHaveLength(3)
    expect(items[0].element.tagName).toBe('A')
    expect(items[0].attributes('href')).toBe('/dashboard')
    expect(items[1].element.tagName).toBe('DIV')
    expect(items[1].text()).toContain('View metrics')
    expect(items[2].attributes('aria-disabled')).toBe('true')

    await items[2].trigger('click')
    expect(onClick).not.toHaveBeenCalled()

    const first = items[0].element as HTMLElement
    first.focus()
    await items[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[1].element)
    await items[1].trigger('keydown', { key: 'Enter' })
    expect(onClick).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  it('keeps a row focused when it becomes disabled, and a disabled row runs no caller handler', async () => {
    const isDisabled = ref(false)
    const onKeydown = vi.fn()
    const onMouseenter = vi.fn()
    const wrapper = mount(defineComponent({
      setup() {
        return () => h(NavHeadingMenu, null, {
          default: () => [
            h(NavHeadingMenuItem, { href: '/a', label: 'Reports', isDisabled: isDisabled.value, onKeydown, onMouseenter }),
          ],
        })
      },
    }), { attachTo: document.body })
    const before = wrapper.get('[role="menuitem"]').element as HTMLElement
    expect(before.tagName).toBe('A')
    before.focus()
    isDisabled.value = true
    await nextTick()
    await nextTick()
    const after = wrapper.get('[role="menuitem"]').element as HTMLElement
    expect(after).not.toBe(before)
    expect(after.getAttribute('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(after)

    await wrapper.get('[role="menuitem"]').trigger('keydown', { key: 'x' })
    await wrapper.get('[role="menuitem"]').trigger('mouseenter')
    expect(onKeydown).not.toHaveBeenCalled()
    expect(onMouseenter).not.toHaveBeenCalled()
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    after.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    wrapper.unmount()
  })

  it('does not take focus back when the app moved it during the swap', async () => {
    const isDisabled = ref(false)
    const elsewhere = document.createElement('button')
    document.body.append(elsewhere)
    const wrapper = mount(defineComponent({
      setup() {
        // 应用在同一次更新里把焦点交给了别处。
        watch(isDisabled, () => elsewhere.focus(), { flush: 'post' })
        return () => h(NavHeadingMenu, null, {
          default: () => [h(NavHeadingMenuItem, { href: '/a', label: 'Reports', isDisabled: isDisabled.value })],
        })
      },
    }), { attachTo: document.body })
    ;(wrapper.get('[role="menuitem"]').element as HTMLElement).focus()
    isDisabled.value = true
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(elsewhere)
    wrapper.unmount()
    elsewhere.remove()
  })

  it('uses a custom link component and focuses the requested item', async () => {
    const focus = ref<NavMenuFocusRequest>('first')
    const wrapper = mount(NavHeadingMenu, {
      attachTo: document.body,
      global: {
        provide: {
          [navMenuFocusKey as symbol]: focus,
        },
      },
      slots: {
        default: () => [
          h(NavHeadingMenuItem, { as: RouterLink, href: '/docs', label: 'Docs' }),
          h(NavHeadingMenuItem, { label: 'Settings' }),
        ],
      },
    })
    await nextTick()
    const items = wrapper.findAll('[role="menuitem"]')
    expect(items[0].attributes('data-to')).toBe('/docs')
    expect(document.activeElement).toBe(items[0].element)
    wrapper.unmount()
  })

  it('acts on the row a held pointer lifts on, and closes when a mouse lifts outside', () => {
    const onFirst = vi.fn()
    const onSecond = vi.fn()
    const onClose = vi.fn()
    const wrapper = mount(NavHeadingMenu, {
      attachTo: document.body,
      props: { onClose },
      slots: {
        default: () => [
          h(NavHeadingMenuItem, { label: 'First', onClick: onFirst }),
          h(NavHeadingMenuItem, { label: 'Second', onClick: onSecond }),
        ],
      },
    })
    const [first, second] = wrapper.findAll('[role="menuitem"]').map(item => item.element)
    const fire = (target: Element, type: string, pointerType: string) =>
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 3, pointerType }))

    fire(first, 'pointerdown', 'touch')
    fire(second, 'pointerup', 'touch')
    expect(onFirst).not.toHaveBeenCalled()
    expect(onSecond).toHaveBeenCalledTimes(1)
    onClose.mockClear()

    fire(first, 'pointerdown', 'mouse')
    fire(document.body, 'pointerup', 'mouse')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
