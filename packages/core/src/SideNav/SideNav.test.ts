import type { SideNavHandle } from './types.js'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import NavHeadingMenu from '../NavMenu/NavHeadingMenu.vue'
import NavHeadingMenuItem from '../NavMenu/NavHeadingMenuItem.vue'
import SideNav from './SideNav.vue'
import SideNavCollapseButton from './SideNavCollapseButton.vue'
import SideNavHeading from './SideNavHeading.vue'
import SideNavItem from './SideNavItem.vue'
import SideNavSection from './SideNavSection.vue'

describe('side-nav', () => {
  it('collapses to an icon rail and restores the labels', async () => {
    const wrapper = mount(SideNav, {
      attachTo: document.body,
      props: { collapsible: true },
      slots: {
        default: () => h(SideNavItem, {
          href: '/home',
          iconClass: 'i-carbon-home',
          label: 'Home',
        }),
      },
    })

    const nav = wrapper.get('nav')
    expect(nav.attributes('aria-label')).toBe('Side navigation')
    expect(nav.attributes('data-collapsed')).toBeUndefined()
    // 同上游：内置折叠按钮在底部行，不在顶部。
    expect(wrapper.get('.astryx-side-nav__footer-row').find('[aria-label="Collapse sidebar"]').exists()).toBe(true)
    expect(wrapper.find('.astryx-side-nav__top [aria-label="Collapse sidebar"]').exists()).toBe(false)

    await wrapper.get('[aria-label="Collapse sidebar"]').trigger('click')
    expect(nav.attributes('data-collapsed')).toBe('true')
    expect(wrapper.get('a').attributes('aria-label')).toBe('Home')
    expect(wrapper.find('[aria-label="Expand sidebar"]').exists()).toBe(true)

    await wrapper.get('[aria-label="Expand sidebar"]').trigger('click')
    expect(nav.attributes('data-collapsed')).toBeUndefined()
    expect(wrapper.get('a').text()).toContain('Home')
    wrapper.unmount()
  })

  it('toggles a nested group and keeps the link separate when the item has an address', async () => {
    const wrapper = mount(SideNav, {
      slots: {
        default: () => [
          h(SideNavSection, { title: 'Library' }, () => h(SideNavItem, {
            href: '/files',
            label: 'Files',
          }, () => h(SideNavItem, { href: '/files/recent', label: 'Recent' }))),
        ],
      },
    })

    expect(wrapper.get('[role="group"]').attributes('aria-labelledby')).toBeTruthy()
    const link = wrapper.get('a[href="/files"]')
    const toggle = wrapper.get('[aria-label="Collapse Files"]')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    await link.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    const controlled = wrapper.get(`#${CSS.escape(toggle.attributes('aria-controls') ?? '')}`)
    expect(controlled.attributes('aria-hidden')).toBe('true')
    expect(controlled.classes()).toContain('astryx-side-nav-item__children--collapsed')
    wrapper.unmount()
  })

  it('follows the collapse hotkey', async () => {
    const wrapper = mount(SideNav, {
      attachTo: document.body,
      props: { collapsible: { hotkey: 'mod+\\' } },
      slots: {
        default: () => h(SideNavItem, { label: 'Home', href: '/home', iconClass: 'i-carbon-home' }),
      },
    })
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { ctrlKey: true, key: '\\' }))
    await nextTick()
    expect(wrapper.get('nav').attributes('data-collapsed')).toBe('true')
    wrapper.unmount()
  })

  it('resizes from the end edge and hides the handle while collapsed', async () => {
    const wrapper = mount(SideNav, {
      props: {
        collapsible: true,
        resizable: { defaultWidth: 280 },
      },
      slots: {
        default: () => h(SideNavItem, { href: '/home', label: 'Home' }),
      },
    })

    const nav = wrapper.get('nav')
    expect(nav.attributes('style')).toContain('280px')
    const handle = wrapper.get('[role="separator"]')
    expect(handle.attributes('aria-controls')).toBe(nav.attributes('id'))
    expect(handle.attributes('aria-label')).toBe('Resize sidebar')

    await wrapper.get('[aria-label="Collapse sidebar"]').trigger('click')
    expect(nav.attributes('data-collapsed')).toBe('true')
    expect(wrapper.find('[role="separator"]').exists()).toBe(false)
    expect(nav.attributes('style') ?? '').not.toContain('280px')
    wrapper.unmount()
  })

  it('toggles through handleRef', async () => {
    const handle = ref<SideNavHandle | null>(null)
    const wrapper = mount(SideNav, {
      props: { collapsible: true, handleRef: handle },
      slots: {
        default: () => h(SideNavItem, { href: '/home', label: 'Home' }),
      },
    })
    await nextTick()
    handle.value?.collapse()
    await nextTick()
    expect(wrapper.get('nav').attributes('data-collapsed')).toBe('true')
    expect(handle.value?.isCollapsed).toBe(true)
    wrapper.unmount()
  })

  it('gives the collapse button the container size and names it with a label', async () => {
    const inside = mount(SideNav, {
      props: { collapsible: true },
      slots: { default: () => h(SideNavItem, { href: '/home', label: 'Home' }) },
    })
    expect(inside.get('[aria-label="Collapse sidebar"]').attributes('data-size')).toBe('sm')

    const outside = mount(SideNavCollapseButton, {
      props: { isCollapsed: false, label: 'Hide rail' },
    })
    const button = outside.get('button')
    expect(button.attributes('data-size')).toBe('md')
    expect(button.attributes('aria-label')).toBe('Hide rail')
    expect(button.attributes('data-icon-only')).toBe('true')

    await outside.setProps({ size: 'lg' })
    expect(outside.get('button').attributes('data-size')).toBe('lg')
    outside.unmount()
  })

  it('places row actions beside the link and drops them when the rail collapses', async () => {
    const wrapper = mount(SideNav, {
      props: { collapsible: true },
      slots: {
        default: () => h(SideNavItem, {
          href: '/files',
          iconClass: 'i-carbon-folder',
          label: 'Files',
        }, {
          actions: () => h('button', { class: 'row-action', type: 'button' }, 'More'),
        }),
      },
    })

    const actions = wrapper.get('.astryx-side-nav-item__actions')
    expect(actions.get('button').text()).toBe('More')
    expect(wrapper.get('a').find('.row-action').exists()).toBe(false)

    await wrapper.get('[aria-label="Collapse sidebar"]').trigger('click')
    expect(wrapper.find('.astryx-side-nav-item__actions').exists()).toBe(false)
    wrapper.unmount()
  })

  it('puts nested indent and caller class/style on the actual row', () => {
    const wrapper = mount(SideNav, {
      slots: {
        default: () => h(SideNavItem, { href: '/settings', label: 'Settings' }, () => [
          h(SideNavItem, { href: '/general', label: 'General', class: 'caller-row' }),
          h(SideNavItem, { href: '/security', label: 'Security', style: { paddingInlineStart: '20px' } }),
        ]),
      },
    })
    const general = wrapper.get('a[href="/general"]')
    const security = wrapper.get('a[href="/security"]')
    expect(general.classes()).toContain('caller-row')
    expect((general.element as HTMLElement).style.getPropertyValue('--_side-nav-indent')).toBe('calc(1 * var(--astryx-spacing-6, 24px))')
    expect((security.element as HTMLElement).style.getPropertyValue('--_side-nav-indent')).toBe('calc(1 * var(--astryx-spacing-6, 24px))')
    expect((security.element as HTMLElement).style.paddingInlineStart).toBe('20px')
  })

  it('lets a caller aria-label win over the visible label once the rail collapses', async () => {
    const wrapper = mount(SideNav, {
      props: { collapsible: true },
      slots: {
        default: () => h(SideNavItem, {
          'aria-label': 'Go home',
          'href': '/home',
          'iconClass': 'i-carbon-home',
          'label': 'Home',
        }),
      },
    })

    await wrapper.get('[aria-label="Collapse sidebar"]').trigger('click')
    expect(wrapper.get('a').attributes('aria-label')).toBe('Go home')
    wrapper.unmount()
  })

  it('没有顶部或底部区域时，滚动区在该侧补成 8px', () => {
    const wrapper = mount(SideNav, { slots: { default: () => h('div', 'body') } })
    const body = wrapper.find('.astryx-side-nav__body')
    expect(body.classes()).toContain('astryx-side-nav__body--no-top')
    expect(body.classes()).toContain('astryx-side-nav__body--no-bottom')

    const withEdges = mount(SideNav, {
      slots: { default: () => h('div', 'body'), top: () => h('div', 'top'), footer: () => h('div', 'foot') },
    })
    const edgeBody = withEdges.find('.astryx-side-nav__body')
    expect(edgeBody.classes()).not.toContain('astryx-side-nav__body--no-top')
    expect(edgeBody.classes()).not.toContain('astryx-side-nav__body--no-bottom')
  })

  it('可折叠项的无障碍标签用 hidden，不进入渲染文字', () => {
    const wrapper = mount(SideNavItem, {
      props: { label: 'Workspace' },
      slots: { default: () => h('div', 'child') },
    })
    const label = wrapper.find('.astryx-side-nav-item__children-inner > span')
    expect(label.attributes('hidden')).toBeDefined()
    expect(label.classes()).not.toContain('astryx-visually-hidden')
  })

  it('names the heading menu button after the visible heading, with or without a heading link', () => {
    for (const headingHref of [undefined, '/console']) {
      const wrapper = mount(SideNavHeading, {
        props: { heading: 'Console', headingHref },
        slots: {
          menu: () => h(NavHeadingMenu, () => h(NavHeadingMenuItem, { href: '/switch', label: 'Switch' })),
        },
      })
      expect(wrapper.get('button[aria-haspopup="menu"]').attributes('aria-label')).toBe('Console, Open menu')
      wrapper.unmount()
    }
  })

  it('opens SideNavHeading menu on ArrowDown (expanded and collapsed), runs caller keydown, and restores focus on Escape', async () => {
    for (const isCollapsed of [false, true]) {
      const onKeydown = vi.fn()
      const wrapper = mount(SideNav, {
        attachTo: document.body,
        props: { label: 'Nav', isCollapsed },
        slots: {
          top: () => h(SideNavHeading, {
            heading: 'Console',
            onKeydown,
          }, {
            icon: () => h('span', { class: 'i-test' }),
            menu: ({ close, focusRequest }: { close: () => void, focusRequest: 'first' | 'last' | null }) =>
              h(NavHeadingMenu, { focusRequest, onClose: close }, () => [
                h(NavHeadingMenuItem, { label: 'Switch workspace' }),
                h(NavHeadingMenuItem, { label: 'Settings' }),
              ]),
          }),
        },
      })

      const trigger = wrapper.get('button[aria-haspopup="menu"]')
      ;(trigger.element as HTMLButtonElement).focus()
      await trigger.trigger('keydown', { key: 'ArrowDown' })
      await nextTick()
      await nextTick()
      expect(onKeydown).toHaveBeenCalledTimes(1)
      expect(document.activeElement?.textContent).toContain('Switch workspace')

      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await nextTick()
      await nextTick()
      expect(document.activeElement).toBe(trigger.element)
      wrapper.unmount()
    }
  })
})
