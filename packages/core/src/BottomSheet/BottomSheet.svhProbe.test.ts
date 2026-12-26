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

  it('deduplicates caller class attributes passed to BottomSheetPanel', async () => {
    const wrapper = mount(BottomSheetPanel, {
      props: {
        state: 'open',
        label: 'Places',
        height: 'tall',
      },
      attrs: {
        class: 'custom-sheet-class',
      },
      attachTo: document.body,
    })
    await nextTick()

    const classTokens = (wrapper.get('.astryx-bottom-sheet').element.getAttribute('class') ?? '')
      .trim()
      .split(/\s+/)
    expect(classTokens.filter(token => token === 'custom-sheet-class')).toHaveLength(1)
  })

  it('suppresses and restores caller transition longhands, shorthand, and mixed styles across a drag', async () => {
    async function runDragCase(style: Record<string, string>) {
      const wrapper = mount(BottomSheetPanel, {
        props: {
          state: 'open',
          label: 'Places',
          height: 'tall',
        },
        attrs: { style },
        attachTo: document.body,
      })
      await nextTick()
      const panel = wrapper.get('.astryx-bottom-sheet').element as HTMLElement
      const handle = wrapper.get('.astryx-bottom-sheet__handle').element as HTMLElement
      Object.defineProperty(panel, 'getBoundingClientRect', {
        configurable: true,
        value: () => ({ x: 0, y: 0, width: 400, height: 600, top: 0, left: 0, right: 400, bottom: 600, toJSON: () => ({}) }),
      })

      const start = new PointerEvent('pointerdown', {
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
        clientY: 10,
        bubbles: true,
      })
      Object.defineProperty(start, 'timeStamp', { value: 100 })
      handle.dispatchEvent(start)

      const move = new PointerEvent('pointermove', {
        pointerId: 1,
        pointerType: 'mouse',
        clientY: 50,
        bubbles: true,
      })
      Object.defineProperty(move, 'timeStamp', { value: 200 })
      window.dispatchEvent(move)
      await nextTick()

      const during = {
        dragging: panel.getAttribute('data-dragging'),
        transition: panel.style.transition,
        transitionProperty: panel.style.transitionProperty,
        transitionDuration: panel.style.transitionDuration,
        transitionTimingFunction: panel.style.transitionTimingFunction,
      }

      const up = new PointerEvent('pointerup', {
        pointerId: 1,
        pointerType: 'mouse',
        clientY: 50,
        bubbles: true,
      })
      Object.defineProperty(up, 'timeStamp', { value: 260 })
      window.dispatchEvent(up)
      await nextTick()

      const after = {
        dragging: panel.getAttribute('data-dragging'),
        transition: panel.style.transition,
        transitionProperty: panel.style.transitionProperty,
        transitionDuration: panel.style.transitionDuration,
        transitionTimingFunction: panel.style.transitionTimingFunction,
      }

      wrapper.unmount()
      return { during, after }
    }

    // 1. Longhands only: sets transition-property: none and keeps timing longhands intact.
    const longhand = await runDragCase({
      transitionDuration: '410ms',
      transitionTimingFunction: 'linear',
    })
    expect(longhand.during.dragging).toBe('true')
    expect(longhand.during.transitionProperty).toBe('none')
    expect(longhand.during.transitionDuration).toBe('410ms')
    expect(longhand.during.transitionTimingFunction).toBe('linear')
    expect(longhand.after.dragging).toBeNull()
    expect(longhand.after.transitionProperty).toBe('')
    expect(longhand.after.transitionDuration).toBe('410ms')
    expect(longhand.after.transitionTimingFunction).toBe('linear')

    // 2. Shorthand only: temporarily writes transition: none, then restores shorthand.
    const shorthand = await runDragCase({
      transition: 'transform 410ms linear',
    })
    expect(shorthand.during.dragging).toBe('true')
    expect(shorthand.during.transition).toBe('none')
    expect(shorthand.after.dragging).toBeNull()
    expect(shorthand.after.transition).toBe('transform 410ms linear')

    // 3. Mixed shorthand + longhand: clears longhand during drag, restores both after release.
    const mixed = await runDragCase({
      transition: 'transform 410ms linear',
      transitionDuration: '520ms',
    })
    expect(mixed.during.dragging).toBe('true')
    expect(mixed.during.transition).toBe('none')
    expect(mixed.during.transitionDuration).toBe('')
    expect(mixed.after.dragging).toBeNull()
    expect(mixed.after.transition).toContain('transform')
    expect(mixed.after.transitionDuration).toBe('520ms')
  })
})
