import type { TransferListOption } from './types.js'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { resetLiveRegionsForTest } from '../composables/internal/announce.js'
import TransferList from './TransferList.vue'

const OPTIONS: readonly TransferListOption[] = [
  { value: 'name', label: 'Name', group: 'Identity' },
  { value: 'owner', label: 'Owner', group: 'Identity' },
  { value: 'notes', label: 'Notes' },
  { value: 'status', label: 'Status', group: 'Details' },
]

beforeEach(() => resetLiveRegionsForTest())
afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

async function settle(): Promise<void> {
  for (let round = 0; round < 3; round += 1) {
    await nextTick()
    await flushPromises()
    await new Promise<void>(done => requestAnimationFrame(() => done()))
  }
}

function politeRegion(): string {
  return document.querySelector('[data-astryx-live-region="polite"]')?.textContent ?? ''
}

interface HarnessOptions {
  initialValue?: readonly string[]
  options?: readonly TransferListOption[]
  /** 调用方收到新值后是否真的写回。 */
  accepts?: boolean
  onChange?: (value: string[]) => void
  extra?: Record<string, unknown>
}

function mountList(options: HarnessOptions = {}) {
  const value = ref<readonly string[]>(options.initialValue ?? [])
  const wrapper = mount(defineComponent({
    setup: () => () => h(TransferList, {
      'label': 'Columns',
      'options': options.options ?? OPTIONS,
      'modelValue': value.value,
      'onUpdate:modelValue': (next: string[]) => {
        options.onChange?.(next)
        if (options.accepts !== false)
          value.value = next
      },
      ...options.extra,
    }),
  }), { attachTo: document.body })
  return { wrapper, value }
}

function button(name: string): HTMLButtonElement {
  const found = Array.from(document.querySelectorAll('button')).find(node =>
    node.getAttribute('aria-label') === name || node.textContent?.trim() === name)
  if (found == null)
    throw new Error(`找不到按钮 ${name}`)
  return found
}

describe('transferList 播报和焦点', () => {
  it('announces a transfer once the owner\'s value shows it', async () => {
    mountList({ initialValue: ['name'] })
    button('Add Owner').click()
    await settle()
    expect(politeRegion()).toContain('Owner')
  })

  it('announces nothing while the owner has not taken the value', async () => {
    const onChange = vi.fn()
    mountList({ initialValue: ['name'], accepts: false, onChange })
    button('Add Owner').click()
    await settle()
    expect(onChange).toHaveBeenCalledWith(['name', 'owner'])
    expect(politeRegion()).toBe('')
  })

  it('moves focus to the next Add in the panel when the pressed one leaves', async () => {
    mountList({ initialValue: [] })
    const add = button('Add Owner')
    add.focus()
    add.click()
    await settle()
    expect(add.isConnected).toBe(false)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Add Status')
  })

  it('announces a search that matches nothing with the empty-search text, not a count', async () => {
    const { wrapper } = mountList({ initialValue: ['name'], extra: { hasSearch: true, emptySearchText: 'Nothing matches' } })
    await wrapper.get('input').setValue('zzz')
    await settle()
    expect(politeRegion()).toContain('Nothing matches')
    expect(politeRegion()).not.toMatch(/\d/)
  })
})

describe('transferList 分组、清空和命名', () => {
  it('puts options without a group under Other, before the named groups', () => {
    mountList()
    const available = document.querySelector('.astryx-transfer-list-panel[data-side="available"]')!
    const headings = Array.from(available.querySelectorAll('.astryx-transfer-list-panel__group-heading'))
      .map(node => node.textContent?.trim())
    expect(headings).toEqual(['Other', 'Identity', 'Details'])
  })

  it('keeps Clear unavailable when only values without an option are selected', () => {
    mountList({ initialValue: ['ghost'], extra: { hasClear: true } })
    expect(button('Clear').getAttribute('aria-disabled')).toBe('true')
  })

  it('names the list with its label and the caller\'s aria-labelledby together', () => {
    const { wrapper } = mountList({ extra: { 'aria-labelledby': 'outer-heading' } })
    const ids = wrapper.get('.astryx-transfer-list').attributes('aria-labelledby')!.split(' ')
    expect(ids).toHaveLength(2)
    expect(ids[1]).toBe('outer-heading')
    expect(document.getElementById(ids[0]!)?.textContent).toContain('Columns')
  })

  it('links no description when it is empty', () => {
    const { wrapper } = mountList({ extra: { description: '' } })
    expect(wrapper.get('.astryx-transfer-list').attributes('aria-describedby')).toBeUndefined()
  })

  it('declares the panel block-size variables on the list itself', () => {
    const css = readFileSync(resolve(__dirname, '../../styles/transfer-list.css'), 'utf8')
    const rule = css.match(/\.astryx-transfer-list \{[^}]*\}/)?.[0] ?? ''
    expect(rule).toContain('--astryx-transfer-list-panel-min-block-size: 12rem')
    expect(rule).toContain('--astryx-transfer-list-panel-max-block-size: 20rem')
  })
})
