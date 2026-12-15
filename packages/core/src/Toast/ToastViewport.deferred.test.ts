import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { resetLiveRegionsForTest } from '../composables/testing/resetLiveRegions.js'
import { toastStore } from './store.js'
import { controlToastViewportLoad, flushAnnouncements, recordAnnouncements } from './testUtils.js'
import ToastViewport from './ToastViewport.vue'
import { resetToastViewportLoadForTest } from './toastViewportLoader.js'
import { useToast } from './useToast.js'

enableAutoUnmount(afterEach)

const win = window as unknown as Record<string, unknown>
let load: ReturnType<typeof controlToastViewportLoad>

beforeEach(() => {
  // 空闲预下载默认不触发，测试自己决定视口什么时候下载。
  win.requestIdleCallback = vi.fn()
  load = controlToastViewportLoad()
})

afterEach(() => {
  delete win.requestIdleCallback
  resetToastViewportLoadForTest()
  resetLiveRegionsForTest()
  toastStore.toasts.splice(0)
  document.body.innerHTML = ''
})

function viewport(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.astryx-toast-viewport')
}

describe('toastViewport loads on demand', () => {
  it('renders no viewport and loads nothing before a toast or an idle moment', async () => {
    mount(ToastViewport, { attachTo: document.body })
    await nextTick()

    expect(load.count).toBe(0)
    expect(viewport()).toBeNull()
    expect(document.querySelector('[role="region"]')).toBeNull()
  })

  it('loads the viewport with the first toast, which waits and then shows', async () => {
    mount(ToastViewport, { attachTo: document.body })
    useToast()({ body: 'Saved', isAutoHide: false })
    await nextTick()

    expect(load.count).toBe(1)
    expect(viewport()).toBeNull()
    expect(document.body.textContent).not.toContain('Saved')

    await load.succeed()

    expect(viewport()?.querySelector('[data-toast-id]')?.textContent).toContain('Saved')
  })

  it('loads the viewport once the page is idle, before any toast', async () => {
    win.requestIdleCallback = (callback: () => void) => callback()
    mount(ToastViewport, { attachTo: document.body })
    if (document.readyState !== 'complete')
      window.dispatchEvent(new Event('load'))

    expect(load.count).toBe(1)
    await load.succeed()

    expect(viewport()).not.toBeNull()
    expect(viewport()!.getAttribute('role')).toBeNull()
  })

  it('announces the toasts that waited through the shared region, and only once', async () => {
    const recorder = recordAnnouncements()
    mount(ToastViewport, { attachTo: document.body })
    useToast()({ body: 'Saved', isAutoHide: false })
    await nextTick()
    await load.succeed()
    await flushAnnouncements()

    expect(recorder.log).toEqual(['polite:Saved'])
    const card = viewport()!.querySelector('.astryx-toast')!
    expect(card.getAttribute('role')).toBeNull()
    expect(card.getAttribute('aria-live')).toBeNull()

    // 视口已经在了，之后的提示照常由卡片自己的 live 区域播报。
    useToast()({ body: 'Copied', isAutoHide: false })
    await flushAnnouncements()
    recorder.stop()

    expect(recorder.log).toEqual(['polite:Saved'])
    const cards = viewport()!.querySelectorAll('.astryx-toast')
    expect(cards[cards.length - 1]!.getAttribute('role')).toBe('status')
  })

  it('reuses the loaded viewport when a later ToastViewport mounts', async () => {
    const first = mount(ToastViewport, { attachTo: document.body })
    useToast()({ body: 'Saved', isAutoHide: false })
    await nextTick()
    await load.succeed()
    first.unmount()

    mount(ToastViewport, { attachTo: document.body })
    await nextTick()

    expect(load.count).toBe(1)
    expect(viewport()?.textContent).toContain('Saved')
  })
})
