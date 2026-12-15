import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { resetLiveRegionsForTest } from '../composables/testing/resetLiveRegions.js'
import { addModalOutlet, resetModalOutletsForTests } from '../layer/modalOutlet.js'
import { toastStore } from './store.js'
import { controlToastViewportLoad, flushAnnouncements, recordAnnouncements } from './testUtils.js'
import ToastViewport from './ToastViewport.vue'
import { resetToastViewportLoadForTest } from './toastViewportLoader.js'
import { useToast } from './useToast.js'

enableAutoUnmount(afterEach)

const win = window as unknown as Record<string, unknown>
let load: ReturnType<typeof controlToastViewportLoad>
let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  win.requestIdleCallback = vi.fn()
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  load = controlToastViewportLoad()
})

afterEach(() => {
  vi.useRealTimers()
  warn.mockRestore()
  delete win.requestIdleCallback
  resetToastViewportLoadForTest()
  resetLiveRegionsForTest()
  resetModalOutletsForTests()
  toastStore.toasts.splice(0)
  document.body.innerHTML = ''
})

function plainTexts(): string[] {
  return [...document.querySelectorAll('.astryx-toast-plain-fallback__toast')].map(el => el.textContent!.trim())
}

async function mountWithFailedLoad(body = 'Saved'): Promise<void> {
  mount(ToastViewport, { attachTo: document.body })
  useToast()({ body, isAutoHide: false })
  await nextTick()
  await load.fail()
}

describe('toastViewport after a failed load', () => {
  it('shows each waiting toast as plain text with no live role, announced once', async () => {
    const recorder = recordAnnouncements()
    await mountWithFailedLoad()
    await flushAnnouncements()

    expect(plainTexts()).toEqual(['Saved'])
    const strip = document.querySelector('.astryx-toast-plain-fallback')!
    expect(strip.querySelector('[role], [aria-live]')).toBeNull()
    expect(strip.getAttribute('role')).toBeNull()
    expect(recorder.log).toEqual(['polite:Saved'])
    expect(document.querySelector('.astryx-toast-viewport')).toBeNull()
    expect(warn).toHaveBeenCalledTimes(1)

    useToast()({ body: 'Upload failed', type: 'error', isAutoHide: false })
    await flushPromises()
    await flushAnnouncements()
    recorder.stop()

    expect(plainTexts()).toEqual(['Saved', 'Upload failed'])
    expect(recorder.log).toEqual(['polite:Saved', 'assertive:Upload failed'])
  })

  it('tries again on the next toast, then shows the cards without announcing them again', async () => {
    const recorder = recordAnnouncements()
    await mountWithFailedLoad()
    await flushAnnouncements()

    useToast()({ body: 'Copied', isAutoHide: false })
    await nextTick()
    expect(load.count).toBe(2)
    await load.succeed()
    await flushAnnouncements()
    recorder.stop()

    expect(plainTexts()).toEqual([])
    const cards = [...document.querySelectorAll('.astryx-toast-viewport .astryx-toast')]
    expect(cards.map(card => card.textContent)).toEqual([expect.stringContaining('Saved'), expect.stringContaining('Copied')])
    expect(cards.map(card => card.getAttribute('role'))).toEqual([null, null])
    expect(recorder.log).toEqual(['polite:Saved', 'polite:Copied'])
  })

  it('tries again 1 s and 4 s later, then when the network comes back', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    await mountWithFailedLoad()
    expect(load.count).toBe(1)

    await vi.advanceTimersByTimeAsync(999)
    expect(load.count).toBe(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(load.count).toBe(2)
    await load.fail()

    await vi.advanceTimersByTimeAsync(4000)
    expect(load.count).toBe(3)
    await load.fail()

    await vi.advanceTimersByTimeAsync(60_000)
    expect(load.count).toBe(3)
    expect(plainTexts()).toEqual(['Saved'])

    window.dispatchEvent(new Event('online'))
    expect(load.count).toBe(4)
    await load.succeed()

    expect(plainTexts()).toEqual([])
    expect(document.querySelector('.astryx-toast-viewport')?.textContent).toContain('Saved')
  })

  it('hides a plain toast when its time ends or its dismiss runs', async () => {
    const onHide = vi.fn()
    mount(ToastViewport, { attachTo: document.body })
    useToast()({ body: 'Brief', autoHideDuration: 20, onHide })
    const dismiss = useToast()({ body: 'Pinned', isAutoHide: false })
    await nextTick()
    await load.fail()
    expect(plainTexts()).toEqual(['Brief', 'Pinned'])

    await new Promise(resolve => setTimeout(resolve, 40))
    await nextTick()
    expect(onHide).toHaveBeenCalledWith('auto')
    expect(plainTexts()).toEqual(['Pinned'])

    dismiss()
    await nextTick()
    expect(plainTexts()).toEqual([])
  })

  it('follows a uniqueID overwrite and announces the new text', async () => {
    const recorder = recordAnnouncements()
    mount(ToastViewport, { attachTo: document.body })
    useToast()({ body: 'Uploading 10%', uniqueID: 'upload', isAutoHide: false })
    await nextTick()
    await load.fail()
    await flushAnnouncements()

    useToast()({ body: 'Uploading 40%', uniqueID: 'upload', isAutoHide: false })
    await flushPromises()
    await flushAnnouncements()
    recorder.stop()

    expect(plainTexts()).toEqual(['Uploading 40%'])
    expect(recorder.log).toEqual(['polite:Uploading 10%', 'polite:Uploading 40%'])
  })

  it('shows the plain text inside the latest open modal', async () => {
    const dialog = document.createElement('dialog')
    document.body.append(dialog)
    addModalOutlet(dialog)
    await mountWithFailedLoad()

    expect(dialog.querySelector('.astryx-toast-plain-fallback')?.textContent).toContain('Saved')
  })
})
