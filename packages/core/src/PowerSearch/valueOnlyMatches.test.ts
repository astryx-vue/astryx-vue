import type { SearchableItem, SearchSource } from '../composables/useAsyncSource.js'
import type { PowerSearchConfig, PowerSearchItem } from './types.js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { powerSearchMessages } from '../locale/messages/power-search.js'
import { createPowerSearchLookup } from './config.js'
import { createPowerSearchSource } from './source.js'

const genres = [
  { value: 'sf', label: 'Science fiction' },
  { value: 'fic', label: 'Fiction' },
  { value: 'fict', label: 'Fictional essays' },
  { value: 'nf', label: 'Nonfiction' },
  { value: 'cafe', label: 'Café stories' },
]

function source(config: PowerSearchConfig, maxTypedResults = 10) {
  const lookup = createPowerSearchLookup(config)
  return createPowerSearchSource({
    lookup: () => lookup,
    messages: () => powerSearchMessages.en,
    maxTypedResults: () => maxTypedResults,
    maxSourceItems: () => 10,
  })
}

const labels = (items: readonly PowerSearchItem[]): string[] => items.map(item => item.label)

function genreConfig(optIn = true, extra: Partial<PowerSearchConfig['fields'][number]> = {}): PowerSearchConfig {
  return {
    name: 'books',
    fields: [
      { key: 'title', label: 'Title', operators: [{ key: 'contains', label: 'contains', value: { type: 'string' } }] },
      {
        key: 'genre',
        label: 'Genre',
        operators: [{ key: 'is', label: 'is', value: { type: 'enum', values: genres }, isValueOnlyMatchAllowed: optIn }],
        ...extra,
      },
    ],
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('value-only matches', () => {
  it('offers the enum values with a word that starts with the text, whole-label matches first', () => {
    const rows = source(genreConfig()).search('fiction') as PowerSearchItem[]
    expect(labels(rows)).toEqual(['Genre is Fiction', 'Genre is Fictional essays', 'Genre is Science fiction'])
    expect(rows[0]!.auxiliaryData).toEqual({ fieldKey: 'genre', operatorKey: 'is', filterValue: { type: 'enum', value: 'fic' } })
  })

  it('folds case and accents, and lists nothing for an operator that does not opt in', () => {
    expect(labels(source(genreConfig()).search('CAFE') as PowerSearchItem[])).toEqual(['Genre is Café stories'])
    expect(source(genreConfig(false)).search('fiction')).toEqual([])
  })

  it('needs two characters, or the field\'s typeaheadMinQueryLength, and stays off under isValueMatchAllowed: false', () => {
    expect(source(genreConfig()).search('f')).toEqual([])
    expect(source(genreConfig(true, { typeaheadMinQueryLength: 4 })).search('fic')).toEqual([])
    expect(source(genreConfig(true, { isValueMatchAllowed: false })).search('fiction')).toEqual([])
  })

  it('answers no query that starts with a field label', () => {
    const fieldPrefixed = source(genreConfig()).search('genre fic') as PowerSearchItem[]
    expect(fieldPrefixed.length).toBeGreaterThan(0)
    expect(fieldPrefixed.filter(item => item.id.startsWith('__value_only__'))).toEqual([])
    expect(labels(source(genreConfig()).search('title fiction') as PowerSearchItem[])).toEqual(['Title contains "fiction"'])
  })

  it('shows three rows per field, then a More row that carries the text and the operator of the first hidden row', () => {
    const config: PowerSearchConfig = {
      name: 'books',
      fields: [{
        key: 'title',
        label: 'Title',
        operators: [
          { key: 'contains', label: 'contains', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'starts', label: 'starts with', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'ends', label: 'ends with', value: { type: 'string' }, isValueOnlyMatchAllowed: true },
          { key: 'tagged', label: 'is tagged', value: { type: 'string_list' }, isValueOnlyMatchAllowed: true },
        ],
      }],
    }
    const rows = source(config).search(' dune ') as PowerSearchItem[]
    expect(labels(rows)).toEqual([
      'Title contains " dune "',
      'Title starts with " dune "',
      'Title ends with " dune "',
      'More Title matching \'dune\'',
    ])
    expect(rows[3]!.auxiliaryData).toEqual({ fieldKey: 'title', operatorKey: 'tagged', openingQuery: 'dune' })
    expect(rows[3]!.auxiliaryData?.filterValue).toBeUndefined()
  })

  it('does not count toward maxSearchResults', () => {
    const config: PowerSearchConfig = {
      name: 'books',
      fields: [
        { key: 'fiction', label: 'Fiction shelf', operators: [{ key: 'has', label: 'has', value: { type: 'string' } }] },
        { key: 'genre', label: 'Genre', operators: [{ key: 'is', label: 'is', value: { type: 'enum', values: genres }, isValueOnlyMatchAllowed: true }] },
      ],
    }
    const rows = source(config, 1).search('fiction') as PowerSearchItem[]
    expect(labels(rows)).toEqual(['Fiction shelf', 'Genre is Fiction', 'Genre is Fictional essays', 'Genre is Science fiction'])
  })

  it('leaves the content field\'s default operator to the content-search row', () => {
    const config: PowerSearchConfig = {
      name: 'books',
      contentSearchFieldKey: 'title',
      fields: [{ key: 'title', label: 'Title', operators: [{ key: 'contains', label: 'contains', value: { type: 'string' }, isValueOnlyMatchAllowed: true }] }],
    }
    expect(labels(source(config).search('dune') as PowerSearchItem[])).toEqual(['"dune"'])
  })

  it('asks each distinct source once after the text rests, and appends its rows below the others', async () => {
    vi.useFakeTimers()
    const people: SearchableItem[] = [{ id: 'jd', label: 'Jane Doe', auxiliaryData: { photo: 'jane.png' } }, { id: 'jr', label: 'Jane Roe' }]
    const search = vi.fn((query: string) => Promise.resolve(people.filter(item => item.label.toLowerCase().includes(query))))
    const owners: SearchSource = { search }
    const config: PowerSearchConfig = {
      name: 'books',
      fields: [
        { key: 'owner', label: 'Owner', operators: [{ key: 'is', label: 'is', value: { type: 'entity_list', searchSource: owners }, isValueOnlyMatchAllowed: true }] },
        { key: 'reviewer', label: 'Reviewer', operators: [{ key: 'is', label: 'is', value: { type: 'entity_list', searchSource: owners }, isValueOnlyMatchAllowed: true }] },
        { key: 'genre', label: 'Genre', operators: [{ key: 'is', label: 'is', value: { type: 'enum', values: [{ value: 'j', label: 'Jane Austen fan fiction' }] }, isValueOnlyMatchAllowed: true }] },
      ],
    }
    const update = vi.fn()
    const pending = source(config).search('jane', undefined, { update }) as Promise<PowerSearchItem[]>
    expect(labels(update.mock.calls[0]![0])).toEqual(['Genre is Jane Austen fan fiction'])
    await vi.advanceTimersByTimeAsync(149)
    expect(search).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    const rows = await pending
    expect(search).toHaveBeenCalledTimes(1)
    expect(search).toHaveBeenCalledWith('jane')
    expect(labels(rows)).toEqual([
      'Genre is Jane Austen fan fiction',
      'Owner is Jane Doe',
      'Owner is Jane Roe',
      'Reviewer is Jane Doe',
      'Reviewer is Jane Roe',
    ])
    expect(rows[1]!.auxiliaryData?.filterValue).toEqual({ type: 'entity_list', value: [{ id: 'jd', label: 'Jane Doe', photo: 'jane.png' }] })
  })

  it('cancels the hold and a working source when a newer query supersedes it', async () => {
    vi.useFakeTimers()
    const cancel = vi.fn()
    const search = vi.fn(() => new Promise<SearchableItem[]>(() => {}))
    const config: PowerSearchConfig = {
      name: 'books',
      fields: [{ key: 'owner', label: 'Owner', operators: [{ key: 'is', label: 'is', value: { type: 'entity_list', searchSource: { search, cancel } }, isValueOnlyMatchAllowed: true }] }],
    }
    const powerSource = source(config)
    const held = powerSource.search('ja') as Promise<PowerSearchItem[]>
    held.catch(() => {})
    powerSource.cancel!()
    await vi.advanceTimersByTimeAsync(200)
    expect(search).not.toHaveBeenCalled()
    await expect(held).rejects.toThrow('superseded')

    const working = powerSource.search('jan') as Promise<PowerSearchItem[]>
    working.catch(() => {})
    await vi.advanceTimersByTimeAsync(150)
    expect(search).toHaveBeenCalledTimes(1)
    powerSource.cancel!()
    expect(cancel).toHaveBeenCalledTimes(1)
    await expect(working).rejects.toThrow('superseded')
  })
})
