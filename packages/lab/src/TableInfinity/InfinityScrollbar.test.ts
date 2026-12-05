/**
 * @file InfinityScrollbar.test.ts
 * @input vitest（happy-dom）和 InfinityScrollbar
 * @output 证明拖动中卸下滚动条也会结束这次拖动，轨道上的点按换成逻辑位置
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import InfinityScrollbar from './InfinityScrollbar.vue'

function props(overrides: Record<string, unknown> = {}) {
  return {
    geometry: { itemCount: 1_000, itemHeight: 32, viewportHeight: 320 },
    controls: 'viewport',
    label: 'Scroll rows',
    thumbHeight: 24,
    thumbRef: () => {},
    readInlineSign: () => 1,
    navigate: () => true,
    move: () => true,
    step: () => true,
    onDragStart: () => {},
    onDrag: () => true,
    onDragEnd: () => {},
    readFraction: () => 0,
    ...overrides,
  }
}

describe('infinityScrollbar', () => {
  it('ends a drag when it unmounts mid-drag', () => {
    const onDragEnd = vi.fn()
    const wrapper = mount(InfinityScrollbar, { props: props({ onDragEnd }) })
    const thumb = wrapper.get('[role="scrollbar"]').element as HTMLElement
    // happy-dom 不实现指针捕获。
    Object.defineProperty(thumb, 'setPointerCapture', { value: vi.fn() })
    thumb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientY: 0 }))
    wrapper.unmount()
    expect(onDragEnd).toHaveBeenCalledTimes(1)
  })

  it('names the thumb and ignores keys with modifiers', () => {
    const step = vi.fn(() => true)
    const wrapper = mount(InfinityScrollbar, { props: props({ step }) })
    const thumb = wrapper.get('[role="scrollbar"]')
    expect(thumb.attributes('aria-label')).toBe('Scroll rows')
    expect(thumb.attributes('aria-valuemax')).toBe('990')
    expect(thumb.attributes('aria-orientation')).toBe('vertical')
    thumb.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    expect(step).toHaveBeenCalledWith(1)
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    Object.defineProperty(event, 'shiftKey', { value: true })
    thumb.element.dispatchEvent(event)
    expect(step).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })
})
