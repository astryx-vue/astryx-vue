import type { Component } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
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

function holdLoad(): void {
  gate.loaded!.value = false
}

function releaseLoad(): void {
  gate.loaded!.value = true
}

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'date', label: 'Date' },
]

afterEach(() => {
  releaseLoad()
  document.body.innerHTML = ''
})

/** 键盘打开时停在的那一项：Selector 是选中值，MultiSelector 是第一项。 */
describe.each([
  ['Selector', Selector, '.astryx-selector-trigger', { modelValue: 'banana' }, 'Banana'],
  ['MultiSelector', MultiSelector, '.astryx-multi-selector-trigger', {}, 'Apple'],
] as const)('%s keys while the bottom sheet is loading', (_name, component, triggerSelector, extraProps, openingLabel) => {
  async function openHeld() {
    holdLoad()
    const wrapper = mount(component as typeof Selector, {
      props: { options, label: 'Fruit', presentation: 'bottom-sheet', ...extraProps },
      attachTo: document.body,
    })
    const trigger = wrapper.find(triggerSelector)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(wrapper.find(triggerSelector).attributes('aria-expanded')).toBe('true')
    return { wrapper, trigger }
  }

  async function shownHighlight(): Promise<string | undefined> {
    releaseLoad()
    await vi.waitFor(() => expect(document.querySelector('dialog .is-active')).not.toBeNull(), { timeout: 10_000 })
    await flushPromises()
    return document.querySelector('dialog .is-active')?.textContent?.trim()
  }

  it('keeps the opening option when highlight keys are pressed before the sheet shows', async () => {
    const { wrapper, trigger } = await openHeld()
    for (const key of ['ArrowDown', 'ArrowDown', 'End', 'ArrowUp', 'PageDown']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      trigger.element.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    await nextTick()
    expect(await shownHighlight()).toContain(openingLabel)
    wrapper.unmount()
  })

  it('keeps the opening option when a letter is typed before the sheet shows', async () => {
    const { wrapper, trigger } = await openHeld()
    await trigger.trigger('keydown', { key: 'd' })
    await nextTick()
    expect(await shownHighlight()).toContain(openingLabel)
    // 被拦下的字母不进类型跳转的缓冲：随后键入的 c 单独跳到 Cherry，而不是拼成 dc。
    await trigger.trigger('keydown', { key: 'c' })
    await nextTick()
    expect(document.querySelector('dialog .is-active')?.textContent).toContain('Cherry')
    wrapper.unmount()
  })

  it('moves the highlight once the sheet shows', async () => {
    const { wrapper, trigger } = await openHeld()
    await shownHighlight()
    await trigger.trigger('keydown', { key: 'End' })
    await nextTick()
    expect(document.querySelector('dialog .is-active')?.textContent).toContain('Date')
    wrapper.unmount()
  })
})

describe('multiSelector grid keys while the bottom sheet is loading', () => {
  it('keeps the highlight on the opening option cell when the inline arrows are pressed', async () => {
    holdLoad()
    const wrapper = mount(MultiSelector, {
      props: {
        label: 'Fruit',
        presentation: 'bottom-sheet',
        options: [
          { value: 'apple', label: 'Apple', action: h('button', { type: 'button' }, 'Edit') },
          { value: 'banana', label: 'Banana' },
        ],
      },
      attachTo: document.body,
    })
    const trigger = wrapper.find('.astryx-multi-selector-trigger')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
    trigger.element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    await nextTick()
    expect(trigger.attributes('aria-activedescendant') ?? '').not.toContain('-action-')
    releaseLoad()
    await vi.waitFor(() => expect(document.querySelector('dialog .is-active')).not.toBeNull(), { timeout: 10_000 })
    expect(document.querySelector('dialog .astryx-multi-selector-option-action.is-active')).toBeNull()
    wrapper.unmount()
  })
})
