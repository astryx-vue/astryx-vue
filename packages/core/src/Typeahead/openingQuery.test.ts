import type { Component } from 'vue'
import type { SearchableItem, SearchSource } from '../composables/useAsyncSource.js'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { COMPACT_TOUCH, installMatchMedia } from '../composables/testing/fakeMatchMedia.js'
import Tokenizer from '../Tokenizer/Tokenizer.vue'
import BaseTypeahead from './BaseTypeahead.vue'
import { provideOpeningQuery } from './openingQuery.js'
import Typeahead from './Typeahead.vue'
// 底部弹层平时按需加载；这里在收集阶段先编译好，打开它的用例不会因为第一次编译超时。
import '../BottomSheet/BottomSheet.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

const fruits: SearchableItem[] = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Apricot' },
  { id: 'c', label: 'Banana' },
]

function makeSource() {
  const search = vi.fn((query: string) => fruits.filter(item => item.label.toLowerCase().includes(query.toLowerCase())))
  const source: SearchSource = { search, bootstrap: () => [] }
  return { search, source }
}

/** 给子树提供打开时的查询，再放一个外面的按钮。 */
function renderWith(text: () => string | null, field: Component, props: Record<string, unknown>) {
  const Host = defineComponent({
    setup() {
      provideOpeningQuery(text)
      return () => h('div', [h(field, { label: 'Fruit', ...props }), h('button', { type: 'button' }, 'Elsewhere')])
    },
  })
  return mount(Host, { attachTo: document.body })
}

const combobox = () => document.querySelector<HTMLInputElement>('input[role="combobox"]')!
const options = () => [...document.querySelectorAll('[role="option"]')].map(node => node.textContent?.trim())

async function settle(): Promise<void> {
  await flushPromises()
  await nextTick()
}

describe('typeahead opening query', () => {
  it('mounts holding the text with the caret at its end, and opens the list once the input has focus', async () => {
    const { search, source } = makeSource()
    renderWith(() => 'ap', BaseTypeahead, { searchSource: source, debounceMs: 200 })
    const input = combobox()
    expect(input.value).toBe('ap')
    expect([input.selectionStart, input.selectionEnd]).toEqual([2, 2])
    await settle()
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(search).not.toHaveBeenCalled()

    input.focus()
    await settle()
    expect(search).toHaveBeenCalledTimes(1)
    expect(search).toHaveBeenLastCalledWith('ap', expect.anything(), expect.anything())
    expect(input.getAttribute('aria-expanded')).toBe('true')
    expect(options()).toEqual(['Apple', 'Apricot'])
  })

  it('searches it at once when the input takes focus at mount, and once only', async () => {
    const { search, source } = makeSource()
    renderWith(() => 'ban', BaseTypeahead, { searchSource: source, debounceMs: 200, hasAutoFocus: true })
    await settle()
    expect(document.activeElement).toBe(combobox())
    expect(search).toHaveBeenCalledTimes(1)
    expect(options()).toEqual(['Banana'])
  })

  it('does not search an opening query below the threshold', async () => {
    const { search, source } = makeSource()
    renderWith(() => 'a', BaseTypeahead, { searchSource: source, minQueryLength: 2 })
    combobox().focus()
    await settle()
    expect(combobox().value).toBe('a')
    expect(search).not.toHaveBeenCalled()
    expect(combobox().getAttribute('aria-expanded')).toBe('false')
  })

  it('reads it once: a later change does nothing, and the person edits it as typed text', async () => {
    const { search, source } = makeSource()
    const text = ref('ap')
    renderWith(() => text.value, BaseTypeahead, { searchSource: source, debounceMs: 0 })
    text.value = 'banana'
    await settle()
    expect(combobox().value).toBe('ap')
    combobox().focus()
    await settle()
    combobox().value = 'apr'
    combobox().dispatchEvent(new Event('input'))
    await settle()
    expect(search).toHaveBeenLastCalledWith('apr', expect.anything(), expect.anything())
    expect(options()).toEqual(['Apricot'])
  })

  it('fills an empty Typeahead, and leaves one that mounts with a value showing its Token', async () => {
    const { search, source } = makeSource()
    renderWith(() => 'app', Typeahead, { searchSource: source, debounceMs: 0 })
    expect(combobox().value).toBe('app')
    document.body.innerHTML = ''

    renderWith(() => 'app', Typeahead, { searchSource: source, debounceMs: 0, modelValue: fruits[1] })
    expect(combobox().value).toBe('')
    expect(document.querySelector('.astryx-token')?.textContent).toContain('Apricot')
    expect(search).not.toHaveBeenCalled()
  })
})

describe('tokenizer opening query', () => {
  it('holds it in the inline input until focus, then searches it', async () => {
    const { search, source } = makeSource()
    renderWith(() => 'apr', Tokenizer, { searchSource: source, debounceMs: 200, modelValue: [] })
    const input = combobox()
    expect(input.value).toBe('apr')
    expect(input.selectionStart).toBe(3)
    await settle()
    expect(search).not.toHaveBeenCalled()
    input.focus()
    await settle()
    expect(search).toHaveBeenCalledTimes(1)
    expect(options()).toEqual(['Apricot'])
  })

  it('searches it at the sheet\'s first open instead of listing the bootstrap set', async () => {
    installMatchMedia(query => query === COMPACT_TOUCH)
    const { search, source } = makeSource()
    renderWith(() => 'ban', Tokenizer, { searchSource: source, debounceMs: 0, modelValue: [] })
    document.querySelector<HTMLButtonElement>('.astryx-tokenizer-sheet-trigger')!.click()
    await vi.waitFor(() => expect(document.querySelector<HTMLDialogElement>('.astryx-bottom-sheet-dialog')?.open).toBe(true))
    await settle()
    const sheet = document.querySelector<HTMLElement>('.astryx-tokenizer-sheet')!
    expect(sheet.querySelector<HTMLInputElement>('.astryx-tokenizer-sheet__search input')!.value).toBe('ban')
    await vi.waitFor(() => expect(search).toHaveBeenCalledWith('ban'))
    await vi.waitFor(() => expect([...sheet.querySelectorAll('[role="checkbox"]')].map(row => row.getAttribute('aria-label'))).toEqual(['Banana']))
  })
})
