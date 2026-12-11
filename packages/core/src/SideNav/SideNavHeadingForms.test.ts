/**
 * @file SideNavHeadingForms.test.ts
 * @input vitest (jsdom)、各种形态的 SideNavHeading
 * @output 调用方的属性和监听落在每种形态的根上；收起后只有图标的控件保留自己的角色和名字；
 *   菜单的触发区不含链接和末端内容；盖在原位上的菜单按量出的内边距外扩
 */
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import NavHeadingMenu from '../NavMenu/NavHeadingMenu.vue'
import NavHeadingMenuItem from '../NavMenu/NavHeadingMenuItem.vue'
import SideNav from './SideNav.vue'
import SideNavHeading from './SideNavHeading.vue'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function menu() {
  return h(NavHeadingMenu, () => [h(NavHeadingMenuItem, { href: '/a', label: 'Alpha' })])
}

async function settle(): Promise<void> {
  await nextTick()
  await nextTick()
  await nextTick()
}

function panel(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>('.astryx-nav-disclosure__panel')
}

describe('sideNavHeading DOM props', () => {
  it('reach the heading block in the menu forms, and a caller click also hears the chevron', async () => {
    const onClick = vi.fn()
    for (const props of [{}, { subheadingHref: '/account' }]) {
      const wrapper = mount(SideNavHeading, {
        attachTo: document.body,
        props: { heading: 'Acme', subheading: 'Team', ...props },
        attrs: { 'data-testid': 'heading', 'aria-details': 'help', onClick },
        slots: { menu },
      })
      const root = wrapper.get('[data-testid="heading"]')
      expect(root.classes()).toContain('astryx-side-nav-heading')
      expect(root.attributes('aria-details')).toBe('help')
      expect(wrapper.find('.astryx-tooltip-trigger[data-testid]').exists()).toBe(false)

      onClick.mockClear()
      await wrapper.get('.astryx-side-nav-heading__chevron').trigger('click')
      await settle()
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(panel()).not.toBeNull()
      wrapper.unmount()
    }
  })

  it('reach the collapsed link and menu button, which keep their own role and name', () => {
    for (const slots of [{ icon: () => h('span', 'A') }, { icon: () => h('span', 'A'), menu }]) {
      const wrapper = mount(SideNav, {
        attachTo: document.body,
        props: { collapsible: true, isCollapsed: true },
        slots: {
          header: () => h(SideNavHeading, {
            'heading': 'Acme',
            'headingHref': '/',
            'data-testid': 'heading',
            'role': 'presentation',
            'aria-labelledby': 'other',
          }, slots),
        },
      })
      const control = wrapper.get('[data-testid="heading"]')
      expect(['A', 'BUTTON']).toContain(control.element.tagName)
      expect(control.attributes('role')).toBeUndefined()
      expect(control.attributes('aria-labelledby')).toBeUndefined()
      expect(control.attributes('aria-label')).toBe('Acme')
      wrapper.unmount()
    }
  })

  it('reach the link when the whole heading is a link beside end content', () => {
    const wrapper = mount(SideNavHeading, {
      props: { heading: 'Acme', headingHref: '/' },
      attrs: { 'data-testid': 'heading' },
      slots: { end: () => h('button', { type: 'button' }, 'Switch') },
    })
    expect(wrapper.get('[data-testid="heading"]').element.tagName).toBe('A')
  })
})

describe('sideNavHeading menu trigger area', () => {
  function mountMixed() {
    return mount(SideNavHeading, {
      attachTo: document.body,
      props: { heading: 'Acme', subheading: 'Team', subheadingHref: '/team' },
      slots: { menu, end: () => h('button', { type: 'button', class: 'end-button' }, 'New') },
    })
  }

  it('leaves end content clicks to the caller', async () => {
    const wrapper = mountMixed()
    await wrapper.get('.end-button').trigger('click')
    await settle()
    expect(panel()).toBeNull()

    await wrapper.get('.astryx-side-nav-heading').trigger('click')
    await settle()
    expect(panel()).not.toBeNull()
    wrapper.unmount()
  })

  it('does not open on a hover over a link or end content', async () => {
    vi.useFakeTimers()
    const wrapper = mountMixed()
    const disclosure = wrapper.get('.astryx-nav-disclosure')
    await disclosure.trigger('pointerenter')
    await wrapper.get('a.astryx-side-nav-heading__link').trigger('pointerover')
    await vi.advanceTimersByTimeAsync(400)
    expect(panel()).toBeNull()
    await wrapper.get('.end-button').trigger('pointerover')
    await vi.advanceTimersByTimeAsync(400)
    expect(panel()).toBeNull()

    await wrapper.get('.astryx-side-nav-heading__title').trigger('pointerover')
    await vi.advanceTimersByTimeAsync(400)
    await settle()
    expect(panel()).not.toBeNull()
    wrapper.unmount()
  })
})

describe('sideNavHeading icon with a nested control', () => {
  function mountWithIconControl() {
    return mount(SideNavHeading, {
      attachTo: document.body,
      props: { heading: 'Acme', subheading: 'Account' },
      slots: { menu, icon: () => h('details', [h('summary', { class: 'org' }, 'Org'), 'Plan']) },
    })
  }

  it('does not open the menu on a click on a disclosure summary in the icon', async () => {
    const wrapper = mountWithIconControl()
    const summaries = wrapper.findAll('.org')
    expect(summaries.length).toBeGreaterThan(0)
    for (const summary of summaries) {
      await summary.trigger('click')
      await settle()
      expect(panel()).toBeNull()
    }
    wrapper.unmount()
  })

  it('does not open the menu on a hover over a disclosure summary in the icon', async () => {
    vi.useFakeTimers()
    const wrapper = mountWithIconControl()
    await wrapper.get('.astryx-nav-disclosure').trigger('pointerenter')
    const summaries = wrapper.findAll('.org')
    expect(summaries.length).toBeGreaterThan(0)
    for (const summary of summaries) {
      await summary.trigger('pointerover')
      await vi.advanceTimersByTimeAsync(400)
      expect(panel()).toBeNull()
    }
    wrapper.unmount()
  })
})

describe('sideNavHeading overlap inset', () => {
  it('shifts the covering panel by its own padding plus its heading row\'s margin', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const [top, left, width, height] = this.classList.contains('astryx-nav-disclosure') ? [20, 40, 180, 32] : [0, 0, 0, 0]
      return { top, left, width, height, bottom: top + height, right: left + width, x: left, y: top, toJSON: () => ({}) } as DOMRect
    })
    const computed = window.getComputedStyle
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element: Element, pseudo?: string | null) => {
      const style = computed(element, pseudo)
      if (element.classList.contains('astryx-nav-disclosure__panel'))
        return { ...style, paddingTop: '6px' } as CSSStyleDeclaration
      if (element.classList.contains('astryx-side-nav-heading--echo'))
        return { ...style, marginTop: '6px' } as CSSStyleDeclaration
      return style
    })
    const wrapper = mount(SideNavHeading, { attachTo: document.body, props: { heading: 'Acme' }, slots: { menu } })
    await wrapper.get('button[aria-haspopup="menu"]').trigger('click')
    await settle()

    expect(panel()!.style.top).toBe('8px')
    expect(panel()!.style.left).toBe('28px')
    expect(panel()!.style.minWidth).toBe('204px')
    wrapper.unmount()
  })
})
