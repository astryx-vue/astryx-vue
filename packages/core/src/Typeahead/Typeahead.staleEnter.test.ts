import type { SearchableItem } from '../composables/useAsyncSource.js'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createStaticSource } from '../composables/useAsyncSource.js'
import Tokenizer from '../Tokenizer/Tokenizer.vue'
import Typeahead from './Typeahead.vue'

/**
 * 打的字还在防抖时，列表仍是上一个查询（或聚焦清单）的行。回车不从里面选，
 * 等这段文字自己的行出来再选。太短不搜的文字不受影响。
 */

const fruits: SearchableItem[] = [
  { id: 'apple', label: 'Apple' },
  { id: 'apricot', label: 'Apricot' },
  { id: 'banana', label: 'Banana' },
]

async function flush(): Promise<void> {
  await nextTick()
  await Promise.resolve()
  await nextTick()
}

async function settle(ms = 200): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms)
  await flush()
}

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mountTypeahead(props: Record<string, unknown> = {}) {
  return mount(Typeahead, {
    attachTo: document.body,
    props: {
      label: 'Fruit',
      searchSource: createStaticSource(fruits),
      debounceMs: 150,
      showOnFocus: true,
      ...props,
    },
  })
}

describe('typeahead Enter before the typed text is searched', () => {
  it('picks nothing from the focus list while the typed text waits for its debounce', async () => {
    vi.useFakeTimers()
    const wrapper = mountTypeahead()
    const input = wrapper.get('input[role="combobox"]')
    await input.trigger('focus')
    await settle()
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(3)

    await input.setValue('ban')
    await input.trigger('keydown', { key: 'Enter' })
    await flush()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await settle()
    await wrapper.get('input[role="combobox"]').trigger('keydown', { key: 'Enter' })
    await flush()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(fruits[2])
    wrapper.unmount()
  })

  it('picks nothing from the previous text\'s rows', async () => {
    vi.useFakeTimers()
    const wrapper = mountTypeahead()
    const input = wrapper.get('input[role="combobox"]')
    await input.trigger('focus')
    await input.setValue('ap')
    await settle()
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(2)

    await input.setValue('ban')
    await input.trigger('keydown', { key: 'Enter' })
    await flush()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('picks nothing from the erased text\'s rows right after the field is cleared', async () => {
    vi.useFakeTimers()
    const wrapper = mountTypeahead()
    const input = wrapper.get('input[role="combobox"]')
    await input.trigger('focus')
    await input.setValue('ban')
    await settle()

    await input.setValue('')
    await input.trigger('keydown', { key: 'Enter' })
    await flush()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('still creates from text below minQueryLength, which is never searched', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Tokenizer, {
      attachTo: document.body,
      props: {
        label: 'Tags',
        searchSource: createStaticSource(fruits),
        debounceMs: 150,
        minQueryLength: 3,
        creatable: true,
      },
    })
    const input = wrapper.get('input[role="combobox"]')
    await input.trigger('focus')
    await input.setValue('kw')
    await flush()
    await input.trigger('keydown', { key: 'Enter' })
    await flush()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([{ id: 'kw', label: 'kw' }])
    wrapper.unmount()
  })

  it('ignores a click on stale rows while the next query or focus list waits for its debounce', async () => {
    vi.useFakeTimers()
    const wrapper = mountTypeahead()
    const input = wrapper.get('input[role="combobox"]')
    await input.trigger('focus')
    await input.setValue('ap')
    await settle()
    const staleOption = document.querySelector<HTMLElement>('[data-option-id="apple"]')!
    expect(staleOption).not.toBeNull()

    await input.setValue('ban')
    staleOption.click()
    await flush()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await settle()
    const currentOption = document.querySelector<HTMLElement>('[data-option-id="banana"]')!
    currentOption.click()
    await flush()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(fruits[2])
    wrapper.unmount()
  })
})
