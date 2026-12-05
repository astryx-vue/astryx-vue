/**
 * @file MobileNavLazyDrawer.test.ts
 * @input vitest (jsdom)、按需加载的抽屉位 MobileNavDrawer、MobileNavToggle、TopNav
 * @output 加载前是带抽屉 id 的空 dialog；切换按钮的悬停（触摸除外）、聚焦、按下开始加载；
 *   加载前的打开在抽屉挂上后照常打开；加载失败撤回一次打开、警告一次，不去关一个已经关着的抽屉，
 *   下次打开重新请求
 */
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import AppShell from '../AppShell/AppShell.vue'
import { resetScrollLockForTest } from '../composables/internal/scrollLock.js'
import { resetDismissStackForTests } from '../layer/dismissStack.js'
import TopNav from '../TopNav/TopNav.vue'
import TopNavItem from '../TopNav/TopNavItem.vue'
import { loadedMobileNav, resetMobileNavDrawerForTest } from './lazyMobileNav.js'
import MobileNav from './MobileNav.vue'
import MobileNavDrawer from './MobileNavDrawer.vue'
import MobileNavToggle from './MobileNavToggle.vue'

function deferredImport() {
  let resolve!: () => void
  let reject!: (error: unknown) => void
  const importer = vi.fn(() => new Promise<{ default: typeof MobileNav }>((res, rej) => {
    resolve = () => res({ default: MobileNav })
    reject = rej
  }))
  return { importer, resolve: () => resolve(), reject: (error: unknown) => reject(error) }
}

beforeEach(() => {
  resetMobileNavDrawerForTest()
})

afterEach(() => {
  resetMobileNavDrawerForTest()
  resetScrollLockForTest()
  resetDismissStackForTests()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('mobile-nav 抽屉按需加载', () => {
  it('加载前只放一个带抽屉 id 的空 dialog，顶栏的切换按钮指向它', async () => {
    const pending = deferredImport()
    resetMobileNavDrawerForTest(pending.importer)
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
    const wrapper = mount(TopNav, {
      attachTo: document.body,
      props: { label: 'Main', mobileQuery: '(max-width: 600px)' },
      slots: { default: () => h(TopNavItem, { label: 'Docs', href: '/docs' }) },
    })
    await nextTick()
    const toggle = wrapper.get('button.astryx-mobile-nav-toggle')
    const id = toggle.attributes('aria-controls')!
    const dialog = document.getElementById(id)!
    expect(dialog.tagName).toBe('DIALOG')
    expect(dialog.childElementCount).toBe(0)
    expect(dialog.hasAttribute('open')).toBe(false)
    expect(pending.importer).not.toHaveBeenCalled()
    wrapper.unmount()
    vi.unstubAllGlobals()
  })

  it('鼠标悬停、聚焦、按下切换按钮开始加载；触摸的悬停不算', async () => {
    const pending = deferredImport()
    resetMobileNavDrawerForTest(pending.importer)
    const wrapper = mount(MobileNavToggle, { attachTo: document.body, props: { controls: 'drawer' } })
    const button = wrapper.get('button')
    await button.trigger('pointerenter', { pointerType: 'touch' })
    expect(pending.importer).not.toHaveBeenCalled()
    await button.trigger('pointerenter', { pointerType: 'mouse' })
    expect(pending.importer).toHaveBeenCalledTimes(1)

    for (const event of ['focus', 'pointerdown'] as const) {
      resetMobileNavDrawerForTest(pending.importer)
      pending.importer.mockClear()
      await button.trigger(event)
      expect(pending.importer).toHaveBeenCalledTimes(1)
    }
    wrapper.unmount()
  })

  it('加载前发出的打开，在抽屉挂上后照常打开', async () => {
    const pending = deferredImport()
    resetMobileNavDrawerForTest(pending.importer)
    const isOpen = ref(false)
    const wrapper = mount(defineComponent(() => () => h(MobileNavDrawer, {
      'id': 'drawer',
      'label': 'Navigation',
      'isOpen': isOpen.value,
      'onUpdate:isOpen': (next: boolean) => {
        isOpen.value = next
      },
    }, () => h('a', { href: '/docs' }, 'Docs'))), { attachTo: document.body })
    isOpen.value = true
    await nextTick()
    expect(pending.importer).toHaveBeenCalledTimes(1)
    expect(document.querySelector('#drawer a')).toBeNull()

    pending.resolve()
    await flushPromises()
    await nextTick()
    expect(loadedMobileNav.value).not.toBeNull()
    const dialog = document.getElementById('drawer') as HTMLDialogElement
    expect(dialog.querySelector('a')?.textContent).toBe('Docs')
    expect(dialog.hasAttribute('open')).toBe(true)
    expect(isOpen.value).toBe(true)
    wrapper.unmount()
  })

  it('加载失败撤回这次打开、只警告一次；抽屉已经关了就不再去关；下次打开重新请求', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let pending = deferredImport()
    resetMobileNavDrawerForTest(pending.importer)
    const isOpen = ref(false)
    const onOpenChange = vi.fn()
    const wrapper = mount(defineComponent(() => () => h(MobileNavDrawer, {
      'id': 'drawer',
      'isOpen': isOpen.value,
      onOpenChange,
      'onUpdate:isOpen': (next: boolean) => {
        isOpen.value = next
      },
    })), { attachTo: document.body })

    isOpen.value = true
    await nextTick()
    pending.reject(new Error('offline'))
    await flushPromises()
    expect(isOpen.value).toBe(false)
    expect(onOpenChange).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(warn.mock.calls.filter(([message]) => String(message).includes('could not load'))).toHaveLength(1)

    // 打开又在加载完之前关掉：失败的结果回来时不再发关闭。
    pending = deferredImport()
    resetMobileNavDrawerForTest(pending.importer)
    onOpenChange.mockClear()
    isOpen.value = true
    await nextTick()
    expect(pending.importer).toHaveBeenCalledTimes(1)
    isOpen.value = false
    await nextTick()
    pending.reject(new Error('offline'))
    await flushPromises()
    expect(onOpenChange).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('外壳在加载前就打开：抽屉挂上后打开，顶栏的条目随后搬进抽屉', async () => {
    const pending = deferredImport()
    resetMobileNavDrawerForTest(pending.importer)
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
    const wrapper = mount(AppShell, {
      attachTo: document.body,
      props: { mobileNavOpen: true },
      slots: {
        default: () => 'Page',
        topNav: () => h(TopNav, null, { default: () => h(TopNavItem, { href: '/home', label: 'Home' }) }),
      },
    })
    await nextTick()
    expect(pending.importer).toHaveBeenCalledTimes(1)
    expect(document.body.querySelector('dialog .astryx-top-nav-item')).toBeNull()

    pending.resolve()
    await flushPromises()
    await nextTick()
    await nextTick()
    const dialog = document.body.querySelector('dialog')!
    expect(dialog.hasAttribute('open')).toBe(true)
    expect(dialog.querySelector('.astryx-top-nav-item')?.getAttribute('data-mode')).toBe('drawer')
    wrapper.unmount()
    vi.unstubAllGlobals()
  })
})
