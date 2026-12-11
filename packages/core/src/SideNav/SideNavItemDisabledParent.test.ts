/**
 * @file SideNavItemDisabledParent.test.ts
 * @input vitest、带下级的 SideNavItem
 * @output 禁用只管行自己的链接或动作，下级保持可达；`collapsible` 变成 false 时下级重新显示
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import SideNav from './SideNav.vue'
import SideNavItem from './SideNavItem.vue'

const child = () => h(SideNavItem, { label: 'Invoices', href: '/billing/invoices' })

function childrenGroup(wrapper: ReturnType<typeof mount>) {
  return wrapper.get('.astryx-side-nav-item__children')
}

describe('a disabled parent keeps its children reachable', () => {
  it('lets a whole-row parent expand by click, and does not announce it as unavailable', async () => {
    const wrapper = mount(SideNavItem, {
      props: { isDisabled: true, label: 'Billing', collapsible: { defaultIsCollapsed: true } },
      slots: { default: child },
    })
    const row = wrapper.get('button[aria-expanded]')
    expect(row.attributes('aria-disabled')).toBeUndefined()
    expect(row.classes()).not.toContain('astryx-nav-item--disabled')
    expect(row.attributes('aria-expanded')).toBe('false')
    expect(childrenGroup(wrapper).attributes('inert')).toBeDefined()

    // 原生按钮的 Enter、Space 也走 click。
    await row.trigger('click')
    expect(row.attributes('aria-expanded')).toBe('true')
    expect(childrenGroup(wrapper).attributes('inert')).toBeUndefined()
    expect(wrapper.find('a[href="/billing/invoices"]').exists()).toBe(true)
  })

  it('keeps a split row\'s own action disabled while its expand button still toggles', async () => {
    const onClick = vi.fn()
    const wrapper = mount(SideNavItem, {
      props: { isDisabled: true, label: 'Billing', href: '/billing', onClick, collapsible: { defaultIsCollapsed: true } },
      slots: { default: child },
    })
    const action = wrapper.get('.astryx-side-nav-item__split')
    expect(action.attributes('aria-disabled')).toBe('true')
    await action.trigger('click')
    expect(onClick).not.toHaveBeenCalled()

    const toggle = wrapper.get('.astryx-side-nav-item__toggle')
    expect(toggle.attributes('aria-disabled')).toBeUndefined()
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(childrenGroup(wrapper).attributes('inert')).toBeUndefined()
  })

  it('leaves the flyout trigger of a disabled parent in a collapsed rail operable', () => {
    const wrapper = mount(SideNav, {
      props: { collapsible: true, isCollapsed: true },
      slots: {
        default: () => h(SideNavItem, { iconClass: 'i-carbon-wallet', isDisabled: true, label: 'Billing' }, { default: child }),
      },
    })
    const trigger = wrapper.get('button[aria-haspopup="menu"]')
    expect(trigger.attributes('aria-disabled')).toBeUndefined()
    expect(trigger.attributes('disabled')).toBeUndefined()
    expect(trigger.classes()).not.toContain('astryx-nav-item--disabled')
  })
})

describe('collapsible turned off', () => {
  it('shows children collapsed through the item\'s own toggle again', async () => {
    const wrapper = mount(SideNavItem, {
      props: { label: 'Billing', collapsible: true },
      slots: { default: child },
    })
    await wrapper.get('button[aria-expanded]').trigger('click')
    expect(childrenGroup(wrapper).classes()).toContain('astryx-side-nav-item__children--collapsed')

    await wrapper.setProps({ collapsible: false })
    expect(childrenGroup(wrapper).classes()).not.toContain('astryx-side-nav-item__children--collapsed')
    expect(childrenGroup(wrapper).attributes('inert')).toBeUndefined()
    expect(childrenGroup(wrapper).attributes('aria-hidden')).toBeUndefined()
  })

  it('shows children collapsed by defaultIsCollapsed again', async () => {
    const wrapper = mount(SideNavItem, {
      props: { label: 'Billing', collapsible: { defaultIsCollapsed: true } },
      slots: { default: child },
    })
    expect(childrenGroup(wrapper).attributes('inert')).toBeDefined()
    await wrapper.setProps({ collapsible: false })
    expect(childrenGroup(wrapper).attributes('inert')).toBeUndefined()
  })
})
