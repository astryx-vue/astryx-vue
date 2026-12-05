import type { SearchableItem } from '../composables/useAsyncSource.js'
import type { PowerSearchConfig } from './types.js'
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetLiveRegionsForTest } from '../composables/internal/announce.js'
import { buttonByText, click, openDialogs, openSheet, phone, renderPowerSearch, settle, step } from './sheetTestUtils.js'
// 底部弹层平时按需加载；这里在收集阶段先编译好，打开它的用例不会因为第一次编译超时。
import '../BottomSheet/BottomSheet.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
  resetLiveRegionsForTest()
})

const people: SearchableItem[] = [
  { id: 'jd', label: 'Jane Doe' },
  { id: 'jr', label: 'Jane Roe' },
  { id: 'ja', label: 'Jane Austen' },
  { id: 'jj', label: 'Jane Jones' },
]

/** 搜索源的答案由测试放行。 */
function heldSource() {
  const answers: Array<(items: SearchableItem[]) => void> = []
  const search = vi.fn((query: string) => new Promise<SearchableItem[]>((resolve) => {
    answers.push(() => resolve(people.filter(item => item.label.toLowerCase().includes(query.toLowerCase()))))
  }))
  return { search, release: () => answers.splice(0).forEach(answer => answer([])) }
}

function config(search: (query: string) => Promise<SearchableItem[]> | SearchableItem[]): PowerSearchConfig {
  return {
    name: 'books',
    contentSearchFieldKey: 'title',
    fields: [
      {
        key: 'title',
        label: 'Title',
        operators: [
          { key: 'contains', label: 'contains', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'starts', label: 'starts with', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'ends', label: 'ends with', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'is', label: 'is', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'is_not', label: 'is not', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
        ],
      },
      {
        key: 'genre',
        label: 'Genre',
        operators: [{ key: 'is', label: 'is', value: { type: 'enum', values: [{ value: 'jz', label: 'Jazz age' }] }, isValueOnlyMatchAllowed: true }],
      },
      {
        key: 'owner',
        label: 'Owner',
        operators: [{ key: 'is', label: 'is', value: { type: 'entity_list', searchSource: { search } }, isValueOnlyMatchAllowed: true }],
      },
    ],
  }
}

const fieldsStep = () => step('fields')!
const contentSearch = () => fieldsStep().querySelector<HTMLInputElement>('[data-sheet-content-search] input, input[data-sheet-content-search]')!
const rowLabels = () => [...fieldsStep().querySelectorAll('.astryx-list-item')].map(row => row.textContent?.trim())

function row(label: string): HTMLElement {
  const found = [...fieldsStep().querySelectorAll<HTMLElement>('.astryx-list-item')].find(item => item.textContent?.trim() === label)
  if (found == null)
    throw new Error(`no row "${label}" in ${JSON.stringify(rowLabels())}`)
  return found.querySelector<HTMLElement>('button') ?? found
}

async function search(text: string): Promise<void> {
  const input = contentSearch()
  input.value = text
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await settle()
}

describe('powerSearch sheet: value-only matches in the content search', () => {
  it('lists the rows it holds at once, joins source rows when the source answers, and shows no empty state meanwhile', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    phone()
    const held = heldSource()
    renderPowerSearch({ props: { config: config(held.search) } })
    await openSheet()
    await search('ja')
    expect(rowLabels()).toEqual([
      '"ja"',
      'Title starts with "ja"',
      'Title ends with "ja"',
      'Title is "ja"',
      'More Title matching \'ja\'',
      'Genre is Jazz age',
    ])
    await vi.advanceTimersByTimeAsync(150)
    expect(held.search).toHaveBeenCalledTimes(1)
    expect(fieldsStep().querySelector('.astryx-power-search-sheet__empty')).toBeNull()
    expect(contentSearch().getAttribute('aria-busy')).toBe('true')

    held.release()
    await settle()
    expect(contentSearch().getAttribute('aria-busy')).toBeNull()
    expect(rowLabels().slice(6)).toEqual(['Owner is Jane Doe', 'Owner is Jane Roe', 'Owner is Jane Austen', 'More Owner matching \'ja\''])
  })

  it('opens a text field\'s value step from its More row with the text as the value', async () => {
    phone()
    renderPowerSearch({ props: { config: config(() => []) } })
    await openSheet()
    await search('dune')
    await click(row('More Title matching \'dune\''))
    await vi.waitFor(() => expect(step('value')).not.toBeNull())
    await settle()
    expect(step('value')!.querySelector<HTMLInputElement>('input[type="text"]')!.value).toBe('dune')
  })

  it('opens a people field\'s Tokenizer sheet on the text from its More row, and Save adds one filter', async () => {
    phone()
    const search_ = vi.fn((query: string) => people.filter(item => item.label.toLowerCase().includes(query.toLowerCase())))
    const { filters } = renderPowerSearch({ props: { config: config(search_) } })
    await openSheet()
    await search('jane')
    await vi.waitFor(() => expect(rowLabels()).toContain('More Owner matching \'jane\''))
    await click(row('More Owner matching \'jane\''))
    const peopleSheet = () => document.querySelector<HTMLElement>('.astryx-tokenizer-sheet')
    await vi.waitFor(() => expect(peopleSheet()).not.toBeNull())
    await settle()
    expect(peopleSheet()!.querySelector<HTMLInputElement>('.astryx-tokenizer-sheet__search input')!.value).toBe('jane')
    await vi.waitFor(() => expect(peopleSheet()!.querySelectorAll('[role="checkbox"]').length).toBe(4))
    await click(peopleSheet()!.querySelector<HTMLElement>('[role="checkbox"][aria-label="Jane Roe"]'))
    await click(buttonByText(peopleSheet()!, 'Save'))
    await vi.waitFor(() => expect(step('manage')).not.toBeNull())
    await click(buttonByText(step('manage')!, 'Done'))
    expect(filters.value).toEqual([{ field: 'owner', operator: 'is', value: { type: 'entity_list', value: [{ id: 'jr', label: 'Jane Roe' }] } }])
  })

  it('returns to Add filter with the text kept when the people sheet closes without a filter', async () => {
    phone()
    renderPowerSearch({ props: { config: config(query => people.filter(item => item.label.toLowerCase().includes(query))) } })
    await openSheet()
    await search('jane')
    await vi.waitFor(() => expect(rowLabels()).toContain('More Owner matching \'jane\''))
    await click(row('More Owner matching \'jane\''))
    await vi.waitFor(() => expect(document.querySelector('.astryx-tokenizer-sheet')).not.toBeNull())
    await settle()
    const dialogs = openDialogs()
    dialogs[dialogs.length - 1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle()
    await vi.waitFor(() => expect(openDialogs().some(dialog => dialog.querySelector('.astryx-tokenizer-sheet') != null)).toBe(false))
    expect(contentSearch().value).toBe('jane')
    expect(rowLabels()).toContain('More Owner matching \'jane\'')
  })
})
