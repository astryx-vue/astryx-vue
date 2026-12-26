import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import ContextMenu from './ContextMenu.vue'
import ContextMenuSurface from './ContextMenuSurface.vue'
import {
  _setContextMenuSurfaceLoaderForTest,
  contextMenuSurfaceLoadFailed,
  loadedContextMenuSurface,
} from './lazyContextMenuSurface.js'
import { resetMenuPress } from './useMenuPress.js'

afterEach(() => {
  document.body.innerHTML = ''
  resetMenuPress()
  _setContextMenuSurfaceLoaderForTest()
  vi.restoreAllMocks()
})

const RECT = { bottom: 70, height: 20, left: 100, right: 140, top: 50, width: 40, x: 100, y: 50 } as DOMRect

function mountMenu(label = 'Row actions') {
  const wrapper = mount(ContextMenu, {
    attachTo: document.body,
    props: { label, items: [{ label: 'Edit' }] },
    slots: { default: () => h('button', { type: 'button' }, 'Target') },
  })
  const trigger = wrapper.get('.astryx-context-menu-trigger').element as HTMLElement
  trigger.getBoundingClientRect = () => RECT
  const anchor = wrapper.get('.astryx-context-menu-anchor').element as HTMLElement
  return { wrapper, trigger, anchor }
}

describe('contextMenu keyboard anchoring and lazy surface', () => {
  it('anchors Shift+F10 and ContextMenu opens at trigger bottom-start even with non-zero center coordinates, including RTL', async () => {
    _setContextMenuSurfaceLoaderForTest(async () => ({ default: ContextMenuSurface }))
    const { trigger, anchor, wrapper } = mountMenu()

    // LTR: bottom-left (0, 20)
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true, cancelable: true }))
    const ltrEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 0, clientX: 120, clientY: 60 })
    trigger.dispatchEvent(ltrEvent)
    await flushPromises()
    expect(ltrEvent.defaultPrevented).toBe(true)
    expect(anchor.style.left).toBe('0px')
    expect(anchor.style.top).toBe('20px')

    // RTL: bottom-right (40, 20)
    trigger.style.direction = 'rtl'
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true, cancelable: true }))
    const rtlEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 0, clientX: 120, clientY: 60 })
    trigger.dispatchEvent(rtlEvent)
    await flushPromises()
    expect(rtlEvent.defaultPrevented).toBe(true)
    expect(anchor.style.left).toBe('40px')
    expect(anchor.style.top).toBe('20px')
    wrapper.unmount()
  })

  it('does not load surface before intent, ignores touch pointerenter, and preloads on mouse pointerenter', async () => {
    const loader = vi.fn(async () => ({ default: ContextMenuSurface }))
    _setContextMenuSurfaceLoaderForTest(loader)
    const { trigger, wrapper } = mountMenu()
    expect(loader).not.toHaveBeenCalled()

    trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }))
    expect(loader).not.toHaveBeenCalled()

    trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    await flushPromises()
    expect(loader).toHaveBeenCalledTimes(1)
    expect(loadedContextMenuSurface.value).toBe(ContextMenuSurface)
    wrapper.unmount()
  })

  it('holds pending open requests while loading and opens only the latest trigger', async () => {
    let resolveLoad!: (mod: { default: typeof ContextMenuSurface }) => void
    const loader = vi.fn(() => new Promise<{ default: typeof ContextMenuSurface }>((resolve) => {
      resolveLoad = resolve
    }))
    _setContextMenuSurfaceLoaderForTest(loader)

    const first = mountMenu('First')
    const second = mountMenu('Second')

    first.trigger.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 }))
    second.trigger.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 115, clientY: 60 }))
    expect(loader).toHaveBeenCalledTimes(1)
    expect(document.querySelectorAll('.astryx-context-menu').length).toBe(0)

    resolveLoad({ default: ContextMenuSurface })
    await flushPromises()

    expect(first.trigger.getAttribute('data-open')).toBeNull()
    expect(second.trigger.getAttribute('data-open')).toBe('open')
    expect(second.anchor.style.left).toBe('15px')
    expect(second.anchor.style.top).toBe('10px')
    first.wrapper.unmount()
    second.wrapper.unmount()
  })

  it('falls back to browser menu on load failure, warns once, and recovers on retry', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let shouldFail = true
    const loader = vi.fn(async () => {
      if (shouldFail)
        throw new Error('chunk failed')
      return { default: ContextMenuSurface }
    })
    _setContextMenuSurfaceLoaderForTest(loader)

    const { trigger, wrapper } = mountMenu()

    // First attempt triggers load that fails
    trigger.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 }))
    await flushPromises()
    expect(contextMenuSurfaceLoadFailed.value).toBe(true)
    expect(warn).toHaveBeenCalledTimes(1)

    // While failed, right-click hands off to browser (not prevented) and retries
    shouldFail = false
    const handoff = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 })
    trigger.dispatchEvent(handoff)
    expect(handoff.defaultPrevented).toBe(false)
    await flushPromises()
    expect(contextMenuSurfaceLoadFailed.value).toBe(false)

    // After recovery, custom menu opens again
    const recovered = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 })
    trigger.dispatchEvent(recovered)
    await flushPromises()
    expect(recovered.defaultPrevented).toBe(true)
    expect(trigger.getAttribute('data-open')).toBe('open')
    wrapper.unmount()
  })

  it('cancels an active long-press timer when handing a failed-load contextmenu to the browser', async () => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    _setContextMenuSurfaceLoaderForTest(async () => {
      throw new Error('chunk failed')
    })

    const { trigger, wrapper } = mountMenu()
    trigger.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 }))
    await flushPromises()
    expect(contextMenuSurfaceLoadFailed.value).toBe(true)

    trigger.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 110, clientY: 55, bubbles: true }))
    const handoff = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 })
    trigger.dispatchEvent(handoff)
    expect(handoff.defaultPrevented).toBe(false)

    await vi.advanceTimersByTimeAsync(1000)
    await flushPromises()
    expect(trigger.getAttribute('data-open')).toBeNull()
    wrapper.unmount()
    vi.useRealTimers()
  })

  it('evaluates BottomSheet load-failure handoff live without computed caching', async () => {
    _setContextMenuSurfaceLoaderForTest(async () => ({ default: ContextMenuSurface }))
    const wrapper = mount(ContextMenu, {
      attachTo: document.body,
      props: { label: 'Sheet menu', items: [{ label: 'Edit' }], presentation: 'bottom-sheet' },
      slots: { default: () => h('button', { type: 'button' }, 'Target') },
    })
    const trigger = wrapper.get('.astryx-context-menu-trigger').element as HTMLElement
    trigger.getBoundingClientRect = () => RECT

    // First contextmenu works normally and mounts ContextMenuSurface
    const initial = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 })
    trigger.dispatchEvent(initial)
    await flushPromises()
    expect(initial.defaultPrevented).toBe(true)

    // Close menu, then trigger BottomSheet load failure callback to arm browserMenuHandOff
    wrapper.vm.close()
    await flushPromises()
    const surfaceComp = wrapper.findComponent(ContextMenuSurface)
    expect(surfaceComp.exists()).toBe(true)
    surfaceComp.props('onSheetLoadFailure')()

    // Next contextmenu must see the armed handoff immediately (not a cached computed false)
    const handoff = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 })
    trigger.dispatchEvent(handoff)
    expect(handoff.defaultPrevented).toBe(false)
    expect(trigger.getAttribute('data-open')).toBeNull()

    // After the handoff gesture ends (next pointer press), the following contextmenu opens the custom menu again
    trigger.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', button: 2, bubbles: true }))
    const next = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 110, clientY: 55 })
    trigger.dispatchEvent(next)
    await flushPromises()
    expect(next.defaultPrevented).toBe(true)
    expect(trigger.getAttribute('data-open')).toBe('open')
    wrapper.unmount()
  })
})
