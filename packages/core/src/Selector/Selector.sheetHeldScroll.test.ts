import type { Component } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import MultiSelector from '../MultiSelector/MultiSelector.vue'
import Selector from './Selector.vue'

/** 底部弹层的模块在测试里由 loaded 放行：放行前打开就停在「等加载」那段。 */
const gate = vi.hoisted(() => ({ loaded: null as null | { value: boolean } }))

vi.mock('../BottomSheet/lazyBottomSheet.js', async () => {
  const { defineComponent, h, ref } = await import('vue')
  const { default: BottomSheet } = await import('../BottomSheet/BottomSheet.vue')
  const loaded = ref(true)
  gate.loaded = loaded
  return {
    LazyBottomSheet: defineComponent({
      inheritAttrs: false,
      setup: (_props, { attrs, slots }) => () => loaded.value ? h(BottomSheet as Component, attrs, slots) : null,
    }),
    preloadBottomSheet: async () => true,
  }
})

const ROW_HEIGHT = 20
const LIST_HEIGHT = 60

/**
 * 按行号排出一个只露三行的列表：列表盒在 0～60，第 n 个选项在 n×20 处。
 * 和浏览器一样，藏起来（display: none）的元素量出来全是 0。
 */
function stubLayout(listboxSelector: string, optionSelector: string): void {
  const zero = { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}) }
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (this.closest('[style*="display: none"]'))
      return zero as DOMRect
    if (this.matches(listboxSelector))
      return { ...zero, bottom: LIST_HEIGHT, height: LIST_HEIGHT } as DOMRect
    const options = [...document.querySelectorAll(optionSelector)]
    const row = options.indexOf(this)
    if (row < 0)
      return zero as DOMRect
    const listbox = this.closest<HTMLElement>(listboxSelector)
    const top = row * ROW_HEIGHT - (listbox?.scrollTop ?? 0)
    return { ...zero, top, bottom: top + ROW_HEIGHT, height: ROW_HEIGHT } as DOMRect
  })
}

/** jsdom 不排版，scrollTop 写了也读回 0：换成一个记得住的值。 */
function stubScrollTop(): void {
  const values = new WeakMap<Element, number>()
  Object.defineProperty(HTMLElement.prototype, 'scrollTop', {
    configurable: true,
    get(this: HTMLElement) {
      return values.get(this) ?? 0
    },
    set(this: HTMLElement, value: number) {
      values.set(this, value)
    },
  })
}

beforeEach(() => {
  gate.loaded!.value = false
  stubScrollTop()
})

afterEach(() => {
  gate.loaded!.value = true
  vi.restoreAllMocks()
  delete (HTMLElement.prototype as unknown as { scrollTop?: unknown }).scrollTop
  document.body.innerHTML = ''
})

const speeds = ['Default', '0.8x', '1x', '1.25x', '1.5x', '2x', '0.75x'].map(value => ({ value, label: value }))

describe.each([
  ['Selector', false],
  ['searchable Selector', true],
] as const)('%s sheet opened while it loads', (_name, searchable) => {
  it('scrolls the selected option into view when the list mounts', async () => {
    stubLayout('.astryx-selector-listbox', '.astryx-selector-option')
    const wrapper = mount(Selector, {
      props: { options: speeds, label: 'Playback speed', modelValue: '0.75x', presentation: 'bottom-sheet', searchable },
      attachTo: document.body,
    })
    await wrapper.find('.astryx-selector-trigger').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.querySelector('dialog')).toBeNull()

    gate.loaded!.value = true
    await vi.waitFor(() => expect(document.querySelector('dialog .is-active')).not.toBeNull(), { timeout: 10_000 })
    await flushPromises()
    const listbox = document.querySelector<HTMLElement>('.astryx-selector-listbox')!
    expect(document.querySelector('dialog .is-active')?.textContent).toContain('0.75x')
    // 第 7 行在 120～140，列表只露 0～60：要滚 80 才能让它贴着底边露出来。
    expect(listbox.scrollTop).toBe(6 * ROW_HEIGHT + ROW_HEIGHT - LIST_HEIGHT)
    wrapper.unmount()
  })
})

describe('multiSelector sheet opened while it loads', () => {
  it('scrolls the opening option into view when the list mounts', async () => {
    stubLayout('.astryx-multi-selector-listbox', '[data-option-id]')
    const options = speeds.map((option, index) => ({ ...option, disabled: index < 6 }))
    const wrapper = mount(MultiSelector, {
      props: { options, label: 'Playback speed', presentation: 'bottom-sheet' },
      attachTo: document.body,
    })
    await wrapper.find('.astryx-multi-selector-trigger').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.querySelector('dialog')).toBeNull()

    gate.loaded!.value = true
    await vi.waitFor(() => expect(document.querySelector('dialog .is-active')).not.toBeNull(), { timeout: 10_000 })
    await flushPromises()
    const listbox = document.querySelector<HTMLElement>('.astryx-multi-selector-listbox')!
    expect(document.querySelector('dialog .is-active')?.textContent).toContain('0.75x')
    expect(listbox.scrollTop).toBe(6 * ROW_HEIGHT + ROW_HEIGHT - LIST_HEIGHT)
    wrapper.unmount()
  })
})
