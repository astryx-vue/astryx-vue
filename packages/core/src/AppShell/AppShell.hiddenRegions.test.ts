import { mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { loadMobileNavDrawer } from '../MobileNav/lazyMobileNav.js'
import MobileNav from '../MobileNav/MobileNav.vue'
import SideNav from '../SideNav/SideNav.vue'
import TopNav from '../TopNav/TopNav.vue'
import TopNavItem from '../TopNav/TopNavItem.vue'
import AppShell from './AppShell.vue'

beforeAll(async () => {
  await loadMobileNavDrawer()
})

function stubViewport(isMobile: boolean): void {
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    addEventListener: () => {},
    matches: isMobile,
    media: '',
    removeEventListener: () => {},
  })))
}

describe('appShell hiddenRegions', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('keeps topNav and sideNav mounted and inert while hiding them and moving focus to main', async () => {
    stubViewport(false)
    const StatefulNav = defineComponent({
      setup() {
        const count = ref(1)
        return { count }
      },
      template: `<button class="counter" @click="count++">{{ count }}</button>`,
    })

    const hiddenRegions = ref<ReadonlyArray<'topNav' | 'sideNav'>>([])
    const wrapper = mount(AppShell, {
      attachTo: document.body,
      props: { hiddenRegions: hiddenRegions.value },
      slots: {
        default: () => h('p', 'Main content'),
        topNav: () => h(StatefulNav),
        sideNav: () => h(SideNav, null, () => h('button', { class: 'side-btn' }, 'Side')),
      },
    })

    const counter = wrapper.get('.counter')
    await counter.trigger('click')
    expect(counter.text()).toBe('2')

    ;(counter.element as HTMLButtonElement).focus()
    expect(document.activeElement).toBe(counter.element)

    await wrapper.setProps({ hiddenRegions: ['topNav', 'sideNav'] })
    await nextTick()

    const topRegion = wrapper.get('.astryx-app-shell__top-nav-region')
    const sideRegion = wrapper.get('.astryx-app-shell__sidenav')
    const sideContent = wrapper.get('.astryx-app-shell__sidenav-content')
    expect(topRegion.attributes('data-hidden')).toBe('true')
    expect(topRegion.element.hasAttribute('inert')).toBe(true)
    expect(sideRegion.attributes('data-hidden')).toBe('true')
    expect(sideContent.element.hasAttribute('inert')).toBe(true)
    expect(wrapper.get('.counter').text()).toBe('2')

    const main = wrapper.get('[role="main"]').element
    expect(document.activeElement).toBe(main)

    await wrapper.setProps({ hiddenRegions: [] })
    await nextTick()
    expect(topRegion.attributes('data-hidden')).toBeUndefined()
    expect(topRegion.element.hasAttribute('inert')).toBe(false)
    expect(wrapper.get('.counter').text()).toBe('2')
    wrapper.unmount()
  })

  it('closes the mobile drawer when regions hide and does not reopen it when revealed', async () => {
    stubViewport(true)
    const wrapper = mount(AppShell, {
      attachTo: document.body,
      props: {
        mobileNav: { isOpen: true },
        hiddenRegions: [],
      },
      slots: {
        default: () => h('p', 'Main'),
        topNav: () => h(TopNav, null, { default: () => h(TopNavItem, { href: '/home', label: 'Home' }) }),
        sideNav: () => h(SideNav),
      },
    })
    await nextTick()
    await nextTick()
    const dialog = document.body.querySelector('dialog')!
    expect(dialog.hasAttribute('open')).toBe(true)

    await wrapper.setProps({ hiddenRegions: ['topNav', 'sideNav'] })
    await nextTick()
    await nextTick()
    // 抽屉变空时按钮消失，不覆写调用方的 mobileNav.isOpen 状态。
    expect(wrapper.find('.astryx-mobile-nav-toggle').exists()).toBe(false)
    expect(wrapper.emitted('mobileNavOpenChange')).toBeUndefined()

    await wrapper.setProps({ hiddenRegions: [] })
    await nextTick()
    await nextTick()
    expect(wrapper.find('.astryx-mobile-nav-toggle').exists()).toBe(true)
    expect(wrapper.find('.astryx-mobile-nav-toggle').attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('keeps TopNav drawer items mounted and preserves state on mobile when topNav hides with no sideNav', async () => {
    stubViewport(true)
    const DrawerCounter = defineComponent({
      setup() {
        const count = ref(1)
        return { count }
      },
      template: `<button class="drawer-counter" @click="count++">{{ count }}</button>`,
    })

    const wrapper = mount(AppShell, {
      attachTo: document.body,
      props: {
        mobileNav: { isOpen: true },
        hiddenRegions: [],
      },
      slots: {
        default: () => h('p', 'Main'),
        topNav: () => h(TopNav, null, { default: () => h(DrawerCounter) }),
      },
    })
    await nextTick()
    await nextTick()

    const counter = document.body.querySelector<HTMLButtonElement>('.drawer-counter')!
    expect(counter).not.toBeNull()
    counter.click()
    await nextTick()
    expect(counter.textContent).toBe('2')

    await wrapper.setProps({ hiddenRegions: ['topNav'] })
    await nextTick()
    await nextTick()
    const drawerContent = document.body.querySelector<HTMLElement>('.astryx-top-nav__drawer')
    expect(drawerContent).not.toBeNull()
    expect(drawerContent?.hasAttribute('hidden')).toBe(true)
    expect(drawerContent?.hasAttribute('inert')).toBe(true)
    expect(drawerContent?.querySelector('.drawer-counter')?.textContent).toBe('2')

    await wrapper.setProps({ hiddenRegions: [] })
    await nextTick()
    await nextTick()
    expect(document.body.querySelector('.astryx-top-nav__drawer')?.hasAttribute('hidden')).toBe(false)
    expect(document.body.querySelector('.drawer-counter')?.textContent).toBe('2')
    wrapper.unmount()
  })

  it('drops section divider on sideNav while sideNav is hidden', async () => {
    stubViewport(false)
    const wrapper = mount(AppShell, {
      props: { variant: 'section', hiddenRegions: ['sideNav'] },
      slots: {
        default: () => 'Body',
        sideNav: () => h(SideNav),
      },
    })
    const side = wrapper.get('.astryx-app-shell__sidenav')
    expect(side.attributes('data-hidden')).toBe('true')
    expect(side.classes()).not.toContain('astryx-layout-panel--divider')
    wrapper.unmount()
  })

  it('warns in dev when hiddenRegions contains an unknown region', () => {
    stubViewport(false)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(AppShell, {
      props: { hiddenRegions: ['banner' as 'topNav'] },
      slots: { default: () => 'Body' },
    })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('hiddenRegions ignores "banner"'))
    wrapper.unmount()
  })
})

describe('mobileNav opener focus fallback', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('moves focus to main when the opener is disabled or hidden on close', async () => {
    const main = document.createElement('main')
    main.textContent = 'Main'
    const opener = document.createElement('button')
    opener.textContent = 'Open'
    document.body.append(main, opener)
    opener.focus()

    const wrapper = mount(MobileNav, {
      attachTo: document.body,
      props: { isOpen: false, label: 'Nav' },
      slots: { default: () => h('a', { href: '/a' }, 'Link') },
    })

    await wrapper.setProps({ isOpen: true })
    await nextTick()
    const dialog = document.body.querySelector('dialog')!
    dialog.setAttribute('open', '')

    // 让打开者在关闭前变为禁用，模拟被隐藏/不可聚焦的情况。
    opener.disabled = true
    await wrapper.setProps({ isOpen: false })
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 350))

    expect(document.activeElement).toBe(main)
    wrapper.unmount()
  })
})
