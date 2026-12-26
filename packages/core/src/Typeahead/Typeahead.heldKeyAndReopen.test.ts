import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import BaseTypeahead from './BaseTypeahead.vue'

const ITEMS = [
  { id: '1', label: 'Alpha' },
  { id: '2', label: 'Beta' },
]

function makeSource() {
  return {
    search: async () => ITEMS,
    bootstrap: async () => ITEMS,
  }
}

async function flushFrames(): Promise<void> {
  await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))
  await flushPromises()
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('baseTypeahead held Enter, Escape reopen, and label', () => {
  it('applies label prop as input aria-label', () => {
    const wrapper = mount(BaseTypeahead, {
      attachTo: document.body,
      props: { searchSource: makeSource(), label: 'Search frameworks' },
    })
    expect(wrapper.get('input').attributes('aria-label')).toBe('Search frameworks')
    wrapper.unmount()
  })

  it('ignores auto-repeated Enter while list is open', async () => {
    const onChange = vi.fn()
    const wrapper = mount(BaseTypeahead, {
      attachTo: document.body,
      props: { searchSource: makeSource(), hasEntriesOnFocus: true, debounceMs: 0, onChange },
    })
    const input = wrapper.get('input').element as HTMLInputElement
    input.focus()
    await flushPromises()
    await nextTick()

    const repeatEnter = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true })
    input.dispatchEvent(repeatEnter)
    expect(repeatEnter.defaultPrevented).toBe(true)
    expect(onChange).not.toHaveBeenCalled()

    const enter = new KeyboardEvent('keydown', { key: 'Enter', repeat: false, bubbles: true, cancelable: true })
    input.dispatchEvent(enter)
    await flushPromises()
    expect(onChange).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('reopens list on a single click after Escape while already focused', async () => {
    const wrapper = mount(BaseTypeahead, {
      attachTo: document.body,
      props: { searchSource: makeSource(), hasEntriesOnFocus: true, debounceMs: 0 },
    })
    const input = wrapper.get('input').element as HTMLInputElement
    input.focus()
    await flushPromises()
    await nextTick()
    expect(input.getAttribute('aria-expanded')).toBe('true')

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await nextTick()
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(input)

    input.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, bubbles: true }))
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, bubbles: true }))
    input.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushFrames()
    expect(input.getAttribute('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('does not open list when pointerdown is followed by pointercancel', async () => {
    const wrapper = mount(BaseTypeahead, {
      attachTo: document.body,
      props: { searchSource: makeSource(), hasEntriesOnFocus: true, debounceMs: 0 },
    })
    const input = wrapper.get('input').element as HTMLInputElement
    input.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, bubbles: true }))
    input.dispatchEvent(new FocusEvent('focus', { bubbles: false }))
    window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 7, bubbles: true }))
    await flushFrames()
    expect(input.getAttribute('aria-expanded')).toBe('false')
    wrapper.unmount()
  })
})
