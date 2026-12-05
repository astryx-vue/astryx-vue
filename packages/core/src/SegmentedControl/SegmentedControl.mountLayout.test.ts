/**
 * Mounting a SegmentedControl reads no layout and makes no animator: the lens
 * lands on the selection at the resize observer's first report.
 */
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import SegmentedControl from './SegmentedControl.vue'
import SegmentedControlItem from './SegmentedControlItem.vue'

const created = vi.hoisted(() => ({ count: 0 }))
vi.mock('../motion/animator', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../motion/animator')>()
  return {
    ...actual,
    createMotionEngine: (...args: Parameters<typeof actual.createMotionEngine>) => {
      created.count++
      return actual.createMotionEngine(...args)
    },
  }
})

/** A resize observer the test reports through. */
const reports: ResizeObserverCallback[] = []
class FakeResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {
    reports.push(callback)
  }

  observed: Element[] = []
  observe(element: Element): void {
    this.observed.push(element)
  }

  unobserve(): void {}
  disconnect(): void {}
  report(): void {
    this.callback(this.observed.map(target => ({ target }) as ResizeObserverEntry), this as unknown as ResizeObserver)
  }
}
const observers: FakeResizeObserver[] = []
vi.stubGlobal('ResizeObserver', class extends FakeResizeObserver {
  constructor(callback: ResizeObserverCallback) {
    super(callback)
    observers.push(this)
  }
})

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('segmentedControl at mount', () => {
  it('reads no layout and makes no animator until the resize observer first reports', async () => {
    const rect = (left: number, width: number): DOMRect => ({ left, top: 0, width, height: 32, x: left, y: 0, right: left + width, bottom: 32, toJSON: () => ({}) }) as DOMRect
    const reads = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.classList.contains('astryx-segmented-control') ? rect(0, 200) : rect(2, 60)
    })
    const wrapper = mount(SegmentedControl, {
      attachTo: document.body,
      props: { label: 'View', modelValue: 'a' },
      slots: { default: () => ['a', 'b'].map(value => h(SegmentedControlItem, { label: value.toUpperCase(), value })) },
    })
    await nextTick()
    const track = wrapper.get('.astryx-segmented-control').element
    expect(reads).not.toHaveBeenCalled()
    expect(created.count).toBe(0)
    expect(track.hasAttribute('data-selection')).toBe(false)

    for (const observer of observers)
      observer.report()
    expect(reads).toHaveBeenCalled()
    expect(track.hasAttribute('data-selection')).toBe(true)
  })
})
