import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import BottomSheetPanel from './BottomSheetPanel.vue'

enableAutoUnmount(afterEach)

type ResizeCallback = (entry: ResizeObserverEntry | undefined) => void
const resizeCallbacks = new Map<Element, ResizeCallback>()

vi.mock('../utils/sharedResizeObserver.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../utils/sharedResizeObserver.js')>()
  return {
    ...actual,
    observeResizeAfterLayout(el: Element, cb: ResizeCallback) {
      resizeCallbacks.set(el, cb)
      return () => {
        resizeCallbacks.delete(el)
      }
    },
  }
})

const origMatchMedia = window.matchMedia
let coarseMatches = true

beforeEach(() => {
  resizeCallbacks.clear()
  coarseMatches = true
  window.matchMedia = vi.fn((query: string) => ({
    matches: query === '(any-pointer: coarse)' ? coarseMatches : false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
})

afterEach(() => {
  window.matchMedia = origMatchMedia
})

describe('bottom sheet panel small viewport probe and caller transitions', () => {
  it('mounts the 100svh probe on coarse pointers and drives reserve from it', async () => {
    const wrapper = mount(BottomSheetPanel, {
      props: {
        state: 'open',
        label: 'Places',
        height: 'tall',
      },
      attachTo: document.body,
    })
    await nextTick()

    const probe = wrapper.find('[data-astryx-small-viewport-probe]')
    expect(probe.exists()).toBe(true)
    expect(probe.attributes('aria-hidden')).toBe('true')

    const cb = resizeCallbacks.get(probe.element)
    expect(cb).toBeDefined()
    cb?.({ borderBoxSize: [{ blockSize: 600 }] } as unknown as ResizeObserverEntry)
    await nextTick()

    const panel = wrapper.get('.astryx-bottom-sheet').element as HTMLElement
    // 40% of 600px probe height = 240px reserve (independent of window.innerHeight).
    expect(panel.style.getPropertyValue('--_sheet-reserve')).toBe('240px')
  })

  it('does not mount the probe on fine pointers', async () => {
    coarseMatches = false
    const wrapper = mount(BottomSheetPanel, {
      props: {
        state: 'open',
        label: 'Places',
        height: 'capped',
      },
      attachTo: document.body,
    })
    await nextTick()
    expect(wrapper.find('[data-astryx-small-viewport-probe]').exists()).toBe(false)
  })

  it('keeps caller transitionDuration and transitionTimingFunction intact', async () => {
    const wrapper = mount(BottomSheetPanel, {
      props: {
        state: 'open',
        label: 'Places',
        height: 'tall',
      },
      attrs: {
        style: {
          transitionDuration: '410ms',
          transitionTimingFunction: 'linear',
        },
      },
      attachTo: document.body,
    })
    await nextTick()

    const panel = wrapper.get('.astryx-bottom-sheet').element as HTMLElement
    expect(panel.style.transitionDuration).toBe('410ms')
    expect(panel.style.transitionTimingFunction).toBe('linear')
  })
})
