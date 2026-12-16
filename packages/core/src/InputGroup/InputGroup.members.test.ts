import type { VueWrapper } from '@vue/test-utils'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { createStaticSource } from '../composables/useAsyncSource.js'
import DateInput from '../DateInput/DateInput.vue'
import MultiSelector from '../MultiSelector/MultiSelector.vue'
import NumberInput from '../NumberInput/NumberInput.vue'
import Selector from '../Selector/Selector.vue'
import TextArea from '../TextArea/TextArea.vue'
import TextInput from '../TextInput/TextInput.vue'
import TimeInput from '../TimeInput/TimeInput.vue'
import Tokenizer from '../Tokenizer/Tokenizer.vue'
import Typeahead from '../Typeahead/Typeahead.vue'
import InputGroup from './InputGroup.vue'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  }))
})

let wrapper: VueWrapper | undefined

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

const options = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]
const items = [{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }]
const OWN = { description: 'Own help', status: { type: 'error' as const, message: 'Own problem' } }

/** 每种能放进组里的控件，带着自己的标签、说明和 error 状态。`control` 找到读屏落在的那个元素。 */
const members: [string, () => ReturnType<typeof h>, string][] = [
  ['TextInput', () => h(TextInput, { label: 'Amount', modelValue: '', ...OWN }), 'input'],
  ['TextArea', () => h(TextArea, { label: 'Amount', modelValue: '', ...OWN }), 'textarea'],
  ['NumberInput', () => h(NumberInput, { label: 'Amount', modelValue: 1, ...OWN }), 'input'],
  ['TimeInput', () => h(TimeInput, { label: 'Amount', presentation: 'text-input', modelValue: '09:00', ...OWN }), 'input'],
  ['DateInput', () => h(DateInput, { label: 'Amount', presentation: 'popover', modelValue: null, ...OWN }), 'input'],
  ['Typeahead', () => h(Typeahead, { label: 'Amount', searchSource: createStaticSource(items), description: OWN.description, status: 'error', statusMessage: 'Own problem' }), 'input'],
  ['Selector', () => h(Selector, { label: 'Amount', options, modelValue: 'a', ...OWN }), '[aria-haspopup]'],
  ['MultiSelector', () => h(MultiSelector, { label: 'Amount', options, modelValue: [], description: OWN.description, status: 'error', statusMessage: 'Own problem' }), '[aria-haspopup]'],
  ['Tokenizer', () => h(Tokenizer, { label: 'Amount', modelValue: [], searchSource: createStaticSource(items), description: OWN.description, status: 'error', statusMessage: 'Own problem' }), 'input'],
]

async function render(child: () => ReturnType<typeof h>, groupProps: Record<string, unknown> = {}): Promise<HTMLElement> {
  wrapper = mount(InputGroup, {
    attachTo: document.body,
    props: { label: 'Price', description: 'Before tax', status: { type: 'warning', message: 'Check the price' }, ...groupProps },
    slots: { default: () => child() },
  })
  for (let i = 0; i < 3; i++)
    await nextTick()
  return document.querySelector<HTMLElement>('.astryx-input-group')!
}

function ids(element: Element, attribute: string): string[] {
  return element.getAttribute(attribute)?.split(/\s+/).filter(Boolean) ?? []
}

function textOf(id: string): string {
  return document.getElementById(id)?.textContent?.trim() ?? ''
}

/** 只按 aria-labelledby、aria-label、原生 label 的顺序算名字，够用来比对先后。 */
function nameOf(control: HTMLElement): string {
  const labelledBy = ids(control, 'aria-labelledby')
  if (labelledBy.length > 0)
    return labelledBy.map(textOf).join(' ')
  return control.getAttribute('aria-label') ?? document.querySelector(`label[for="${control.id}"]`)?.textContent?.trim() ?? ''
}

/** 行里看得见的文字：读屏专用的元素不算。 */
function visibleText(row: HTMLElement): string {
  const clone = row.cloneNode(true) as HTMLElement
  clone.querySelectorAll('[data-hidden="true"] .astryx-field-label, [data-hidden="true"] .astryx-field-description, .astryx-field-status[data-hidden="true"], .astryx-visually-hidden, [aria-live]').forEach(node => node.remove())
  return clone.textContent ?? ''
}

describe('inputGroup 里的字段不画自己的外壳', () => {
  it.each(members)('%s 由组标签加自己的标签命名，接上组的说明和状态，ID 都找得到', async (_, child, selector) => {
    const row = await render(child)
    const control = row.querySelector<HTMLElement>(selector)!
    expect(control).not.toBeNull()
    expect(nameOf(control).startsWith('Price')).toBe(true)
    expect(nameOf(control)).toContain('Amount')

    const described = ids(control, 'aria-describedby')
    const groupDescription = ids(row, 'aria-describedby')
    expect(groupDescription.length).toBe(2)
    for (const id of groupDescription)
      expect(described).toContain(id)
    for (const id of [...described, ...ids(control, 'aria-labelledby')])
      expect(document.getElementById(id), id).not.toBeNull()
  })

  it.each(members)('%s 的标签、说明和状态说明不显示在行里，也不画状态图标', async (_, child) => {
    const row = await render(child)
    const text = visibleText(row)
    expect(text).not.toContain('Amount')
    expect(text).not.toContain('Own help')
    expect(text).not.toContain('Own problem')
    expect(row.querySelector('.astryx-field-status:not([data-hidden="true"])')).toBeNull()
    expect(row.querySelector('.astryx-field-icon, .astryx-field-info-tip')).toBeNull()
  })

  it('字段自己的说明和状态说明留给读屏，接在组的说明后面', async () => {
    const row = await render(() => h(TextInput, { label: 'Amount', modelValue: '', ...OWN }))
    const input = row.querySelector('input')!
    const texts = ids(input, 'aria-describedby').map(textOf)
    expect(texts).toEqual(['Before tax', 'Check the price', 'Own help', 'Own problem'])
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })

  it('没写标签的组照样在组下方显示状态，开发环境提醒补上标签', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const row = await render(() => h(TextInput, { label: 'Amount', modelValue: '' }), { label: undefined })
    const status = document.querySelector<HTMLElement>('.astryx-input-group-shell > .astryx-field-control > .astryx-field-status')!
    expect(status.textContent).toContain('Check the price')
    expect(row.contains(status)).toBe(false)
    expect(row.hasAttribute('aria-labelledby')).toBe(false)
    const input = row.querySelector('input')!
    expect(ids(input, 'aria-describedby')).toContain(status.id)
    expect(nameOf(input)).toBe('Amount')
    expect(warn.mock.calls.some(call => String(call.join(' ')).includes('InputGroup'))).toBe(true)
    warn.mockRestore()
  })
})
