/**
 * @file SideNavRailGroup.test.ts
 * @input vitest (jsdom)、收起轨道上带下级的 SideNavItem
 * @output 键盘焦点显示名字提示、悬停不显示、弹出层打开时提示收起；调用方的属性和监听落在按钮上；
 *   对象形式的 collapsible 在切换时回调 onCollapsedChange
 */
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { resetInteractionModalityForTest } from '../composables/internal/interactionModality.js'
import SideNav from './SideNav.vue'
import SideNavItem from './SideNavItem.vue'

beforeEach(() => {
  vi.useFakeTimers()
  resetInteractionModalityForTest()
  // jsdom 不实现 :focus-visible：有焦点的元素按键盘焦点算。
  const matches = Element.prototype.matches
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector: string) {
    return selector === ':focus-visible' ? this === document.activeElement : matches.call(this, selector)
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mountRail(itemProps: Record<string, unknown> = {}) {
  return mount(SideNav, {
    attachTo: document.body,
    props: { collapsible: true, isCollapsed: true },
    slots: {
      default: () => h(SideNavItem, { iconClass: 'i-carbon-folder', label: 'Projects', ...itemProps }, {
        default: () => h(SideNavItem, { href: '/a', label: 'Alpha' }),
      }),
    },
  })
}

/** 正在显示的提示气泡（关掉的气泡留在 DOM 里，只是 display: none）。 */
function tooltip(): HTMLElement | null {
  const shown = [...document.body.querySelectorAll<HTMLElement>('.astryx-tooltip')].filter(element => element.style.display !== 'none')
  return shown[0] ?? null
}

describe('collapsed rail group', () => {
  it('shows its label on keyboard focus, and not on hover', async () => {
    const wrapper = mountRail()
    const trigger = wrapper.get('button[aria-haspopup="menu"]')

    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(100)
    expect(tooltip()?.textContent ?? '').not.toContain('Projects')

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    ;(trigger.element as HTMLElement).focus()
    await nextTick()
    await nextTick()
    expect(tooltip()?.textContent).toContain('Projects')

    ;(trigger.element as HTMLElement).blur()
    await nextTick()
    await vi.advanceTimersByTimeAsync(300)
    expect(tooltip()?.textContent ?? '').not.toContain('Projects')
    wrapper.unmount()
  })

  it('hides the label while the flyout is open', async () => {
    const wrapper = mountRail()
    const trigger = wrapper.get('button[aria-haspopup="menu"]')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    ;(trigger.element as HTMLElement).focus()
    await nextTick()
    await nextTick()
    expect(tooltip()?.textContent).toContain('Projects')

    await trigger.trigger('click')
    await nextTick()
    await vi.advanceTimersByTimeAsync(300)
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(tooltip()?.textContent ?? '').not.toContain('Projects')
    wrapper.unmount()
  })

  it('passes the caller\'s attributes and mouse handlers to the button and keeps its own name', async () => {
    const onMouseenter = vi.fn()
    const onMouseleave = vi.fn()
    const wrapper = mountRail({ 'data-testid': 'projects', 'aria-label': 'All projects', onMouseenter, onMouseleave })
    const trigger = wrapper.get('[data-testid="projects"]')
    expect(trigger.element.tagName).toBe('BUTTON')
    expect(trigger.attributes('aria-haspopup')).toBe('menu')
    expect(trigger.attributes('aria-label')).toBe('All projects')

    await trigger.trigger('mouseenter')
    await trigger.trigger('mouseleave')
    expect(onMouseenter).toHaveBeenCalledTimes(1)
    expect(onMouseleave).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })
})

describe('controlled nested group', () => {
  it('asks onCollapsedChange for the new state and waits for isCollapsed', async () => {
    const onCollapsedChange = vi.fn()
    const wrapper = mount(SideNavItem, {
      props: { label: 'Projects', collapsible: { isCollapsed: false, onCollapsedChange } },
      slots: { default: () => h(SideNavItem, { href: '/a', label: 'Alpha' }) },
    })
    await wrapper.get('button[aria-expanded]').trigger('click')
    expect(onCollapsedChange).toHaveBeenCalledWith(true)
    expect(wrapper.get('button[aria-expanded]').attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })
})
