import type { SearchableItem } from '../composables/useAsyncSource.js'
import type { PowerSearchConfig, PowerSearchFilter } from './types.js'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import PowerSearch from './PowerSearch.vue'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const people: SearchableItem[] = [
  { id: 'ja', label: 'Jane Austen' },
  { id: 'jd', label: 'Jane Doe' },
  { id: 'jr', label: 'Jane Roe' },
  { id: 'jj', label: 'Jane Jones' },
]

function config(search: (query: string) => SearchableItem[] | Promise<SearchableItem[]> = query => people.filter(item => item.label.toLowerCase().includes(query.toLowerCase()))): PowerSearchConfig {
  return {
    name: 'books',
    fields: [
      {
        key: 'genre',
        label: 'Genre',
        operators: [{ key: 'is', label: 'is', value: { type: 'enum', values: [{ value: 'fic', label: 'Fiction' }, { value: 'sf', label: 'Science fiction' }] }, isValueOnlyMatchAllowed: true }],
      },
      {
        key: 'title',
        label: 'Title',
        operators: [
          { key: 'contains', label: 'contains', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'starts', label: 'starts with', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'ends', label: 'ends with', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'is', label: 'is', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
        ],
      },
      {
        key: 'owner',
        label: 'Owner',
        operators: [{ key: 'is', label: 'is', value: { type: 'entity_list', searchSource: { search } }, isValueOnlyMatchAllowed: true }],
      },
    ],
  }
}

function render(powerConfig: PowerSearchConfig) {
  const filters = ref<PowerSearchFilter[]>([])
  const wrapper = mount(PowerSearch, {
    props: {
      'config': powerConfig,
      'filters': filters.value,
      'onUpdate:filters': (next: PowerSearchFilter[]) => {
        filters.value = next
      },
    },
    attachTo: document.body,
  })
  return { wrapper, filters }
}

async function type(wrapper: ReturnType<typeof render>['wrapper'], text: string): Promise<void> {
  const input = wrapper.get('input[role="combobox"]')
  await input.trigger('focus')
  await input.setValue(text)
  await flushPromises()
  await nextTick()
}

const options = (): string[] => [...document.querySelectorAll('[role="option"]')].map(node => node.textContent?.trim() ?? '')

function option(label: string): HTMLElement {
  const found = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(node => node.textContent?.trim() === label)
  if (found == null)
    throw new Error(`no option "${label}" in ${JSON.stringify(options())}`)
  return found
}

describe('powerSearch value-only matches in the typeahead', () => {
  it('suggests an opted-in operator\'s complete filter for a typed value, and adds it when picked', async () => {
    const { wrapper, filters } = render(config())
    await type(wrapper, 'fiction')
    await vi.waitFor(() => expect(options()).toEqual([
      'Genre is Fiction',
      'Genre is Science fiction',
      'Title contains "fiction"',
      'Title starts with "fiction"',
      'Title ends with "fiction"',
      'More Title matching \'fiction\'',
    ]))
    option('Genre is Fiction').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(filters.value).toEqual([{ field: 'genre', operator: 'is', value: { type: 'enum', value: 'fic' } }])
  })

  it('lists a source field\'s rows once its source answers after the text rests', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const search = vi.fn((query: string) => Promise.resolve(people.filter(item => item.label.toLowerCase().includes(query))))
    const { wrapper } = render(config(search))
    await type(wrapper, 'jane')
    expect(options()).toEqual(['Title contains "jane"', 'Title starts with "jane"', 'Title ends with "jane"', 'More Title matching \'jane\''])
    expect(search).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(150)
    await flushPromises()
    expect(search).toHaveBeenCalledTimes(1)
    expect(options().slice(4)).toEqual(['Owner is Jane Austen', 'Owner is Jane Doe', 'Owner is Jane Roe', 'More Owner matching \'jane\''])
  })

  it('shows the list as busy, not empty, while only a source can answer', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    let answer: (items: SearchableItem[]) => void = () => {}
    const search = vi.fn(() => new Promise<SearchableItem[]>((resolve) => {
      answer = resolve
    }))
    const owners = config(search).fields.filter(field => field.key === 'owner')
    const { wrapper } = render({ name: 'books', fields: owners })
    await type(wrapper, 'jane')
    const listbox = document.querySelector('[role="listbox"]')!
    expect(listbox.textContent).not.toContain('No results')
    expect(listbox.querySelector('.astryx-typeahead-state .astryx-spinner, .astryx-typeahead-state [class*="spinner"]')).not.toBeNull()
    await vi.advanceTimersByTimeAsync(150)
    answer([people[1]!])
    await flushPromises()
    await nextTick()
    expect(options()).toEqual(['Owner is Jane Doe'])
  })

  it('opens a text field\'s editor from its More row holding the text as the value', async () => {
    const { wrapper } = render(config(vi.fn(() => [])))
    await type(wrapper, 'dune')
    option('More Title matching \'dune\'').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    await nextTick()
    const editor = document.querySelector('.astryx-power-search-editor')!
    expect(editor).not.toBeNull()
    expect(editor.querySelector<HTMLInputElement>('.astryx-power-search-editor-value input')!.value).toBe('dune')
    expect(wrapper.findAllComponents({ name: 'AstryxSelector' })[1]!.props('modelValue')).toBe('is')
  })

  it('opens a searching editor from its More row on the text, searched once the editor takes focus', async () => {
    const search = vi.fn((query: string) => people.filter(item => item.label.toLowerCase().includes(query.toLowerCase())))
    const { wrapper } = render(config(search))
    await type(wrapper, 'jane')
    await vi.waitFor(() => expect(options()).toContain('More Owner matching \'jane\''))
    search.mockClear()
    option('More Owner matching \'jane\'').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    const input = document.querySelector<HTMLInputElement>('.astryx-power-search-editor-value input[role="combobox"]')!
    expect(input.value).toBe('jane')
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
    await vi.waitFor(() => expect(search).toHaveBeenCalledWith('jane', expect.anything(), expect.anything()))
    expect(search).toHaveBeenCalledTimes(1)
  })

  it('warns once in development about an opt-in under isValueMatchAllowed: false', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const off = config()
    render({ ...off, fields: off.fields.map(field => field.key === 'genre' ? { ...field, isValueMatchAllowed: false } : field) })
    const messages = warn.mock.calls.map(call => String(call[0])).filter(message => message.includes('isValueOnlyMatchAllowed'))
    expect(messages).toEqual([expect.stringContaining('field "genre", operator "is"')])
  })
})
