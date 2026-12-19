import type { VueWrapper } from '@vue/test-utils'
import type { TableColumn, TableSortState } from './types.js'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import Divider from '../Divider/Divider.vue'
import { useTableColumnResize } from './plugins/columnResize.js'
import { useTableFiltering } from './plugins/filtering.js'
import { useTableSortable } from './plugins/sortable.js'
import Table from './Table.vue'

interface Row extends Record<string, unknown> {
  id: string
  name: string
  age: number
}

const rows: Row[] = [
  { id: '1', name: 'Ada', age: 36 },
  { id: '2', name: 'Grace', age: 45 },
]

const tableCss = readFileSync(resolve(__dirname, '../../styles/table.css'), 'utf8')

interface MountOptions {
  columns?: TableColumn[]
  isMultiSortEnabled?: boolean
  onSortChange?: (sort: TableSortState) => void
  extraPlugins?: () => Record<string, unknown>
}

const mounted: VueWrapper[] = []

function mountSortable(options: MountOptions = {}) {
  const columns = options.columns ?? [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'age', header: 'Age', sortable: true },
  ]
  const wrapper = mount(defineComponent({
    setup() {
      const sort = ref<TableSortState>([])
      const sortable = useTableSortable(() => ({
        sort: sort.value,
        isMultiSortEnabled: options.isMultiSortEnabled,
        onSortChange(next) {
          options.onSortChange?.(next)
          sort.value = next
        },
      }))
      const extra = options.extraPlugins?.() ?? {}
      return () => h(Table, { data: rows, columns, idKey: 'id', plugins: { sortable, ...extra } })
    },
  }), { attachTo: document.body })
  mounted.push(wrapper)
  return wrapper
}

function headerCell(wrapper: VueWrapper, key: string) {
  return wrapper.get(`th[data-column="${key}"]`)
}

function sortButton(wrapper: VueWrapper, key: string) {
  return headerCell(wrapper, key).get('.astryx-table__sort')
}

function describedBy(wrapper: VueWrapper, key: string): string {
  const ids = sortButton(wrapper, key).attributes('aria-describedby')!.split(' ')
  return ids.map(id => wrapper.get(`#${id}`).text()).join(' ')
}

afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  vi.restoreAllMocks()
})

describe('the Sort button beside a sortable header label', () => {
  it('renders a Sort button named by the header content', () => {
    const wrapper = mountSortable()
    const button = sortButton(wrapper, 'name')
    expect(button.element.tagName).toBe('BUTTON')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-label')).toBeUndefined()
    expect(wrapper.get(`#${button.attributes('aria-labelledby')}`).text()).toBe('Name')
    expect(button.text()).toBe('')
  })

  it('is a ghost icon-only button in the header control box', () => {
    const button = sortButton(mountSortable(), 'name')
    expect(button.classes()).toEqual(expect.arrayContaining(['astryx-button', 'astryx-table__header-control']))
    expect(button.attributes('data-variant')).toBe('ghost')
    expect(button.attributes('data-size')).toBe('sm')
    expect(button.attributes('data-icon-only')).toBe('true')
  })

  it('gives an end-aligned and a center-aligned column a different header row than a default one', () => {
    const wrapper = mountSortable({
      columns: [
        { key: 'name', header: 'Name', sortable: true },
        { key: 'age', header: 'Age', sortable: true, align: 'end' },
        { key: 'id', header: 'Id', sortable: true, align: 'center' },
      ],
    })
    const rowOf = (key: string) => headerCell(wrapper, key).get('.astryx-table__sort-row').attributes('data-align')
    expect([rowOf('name'), rowOf('age'), rowOf('id')]).toEqual([undefined, 'end', 'center'])
    expect(tableCss).toMatch(/\.astryx-table__sort-row\[data-align='end'\] \{\s*justify-content: flex-end;/)
    expect(tableCss).toMatch(/\.astryx-table__sort-row\[data-align='center'\] \{\s*justify-content: center;/)
  })

  it('makes the Sort button the header\'s one tab stop', () => {
    const wrapper = mountSortable()
    for (const key of ['name', 'age']) {
      const cell = headerCell(wrapper, key)
      const focusable = cell.findAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      expect(focusable.map(item => item.element)).toEqual([sortButton(wrapper, key).element])
      expect(cell.attributes('tabindex')).toBeUndefined()
    }
  })

  it('sorts on a pointer click on the header\'s label, outside the Sort button', async () => {
    const wrapper = mountSortable()
    const label = headerCell(wrapper, 'name').get('.astryx-table__header-label')
    const button = sortButton(wrapper, 'name')
    expect(button.element.contains(label.element)).toBe(false)
    expect(label.element.compareDocumentPosition(button.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await label.trigger('pointerdown', { pointerType: 'mouse' })
    await label.trigger('click')
    expect(headerCell(wrapper, 'name').attributes('aria-sort')).toBe('ascending')
  })

  it('sorts once on a click on the Sort button', async () => {
    const onSortChange = vi.fn()
    const wrapper = mountSortable({ onSortChange })
    await sortButton(wrapper, 'name').trigger('click')
    expect(onSortChange).toHaveBeenCalledTimes(1)
    expect(headerCell(wrapper, 'name').attributes('aria-sort')).toBe('ascending')
  })

  it('adds a column to a multi-sort on a Shift+click on its label', async () => {
    const onSortChange = vi.fn()
    const wrapper = mountSortable({ isMultiSortEnabled: true, onSortChange })
    await headerCell(wrapper, 'name').get('.astryx-table__header-label').trigger('click')
    await headerCell(wrapper, 'age').get('.astryx-table__header-label').trigger('click', { shiftKey: true })
    expect(onSortChange).toHaveBeenLastCalledWith([
      { sortKey: 'name', direction: 'ascending' },
      { sortKey: 'age', direction: 'ascending' },
    ])
    await headerCell(wrapper, 'name').get('.astryx-table__header-label').trigger('click', { shiftKey: true })
    expect(onSortChange).toHaveBeenLastCalledWith([
      { sortKey: 'name', direction: 'descending' },
      { sortKey: 'age', direction: 'ascending' },
    ])
  })

  it('describes the Sort button by the action its next press takes', async () => {
    const wrapper = mountSortable()
    expect(describedBy(wrapper, 'name')).toBe('Sort ascending')
    await sortButton(wrapper, 'name').trigger('click')
    expect(describedBy(wrapper, 'name')).toBe('Sort descending')
    await sortButton(wrapper, 'name').trigger('click')
    expect(describedBy(wrapper, 'name')).toBe('Clear sort')
    await sortButton(wrapper, 'name').trigger('click')
    expect(headerCell(wrapper, 'name').attributes('aria-sort')).toBeUndefined()
  })

  it('keeps a header\'s own control outside the Sort button, and a click on it does not sort', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onSortChange = vi.fn()
    const wrapper = mountSortable({
      onSortChange,
      columns: [
        { key: 'name', header: () => h('span', ['Recent runs ', h('button', { type: 'button', class: 'legend' }, 'Legend')]), sortable: true },
        { key: 'age', header: 'Age', sortable: true },
      ],
    })
    const legend = wrapper.get('button.legend')
    expect(sortButton(wrapper, 'name').element.contains(legend.element)).toBe(false)
    await legend.trigger('click')
    expect(onSortChange).not.toHaveBeenCalled()
    await headerCell(wrapper, 'name').get('.astryx-table__header-label > span').trigger('click')
    expect(onSortChange).toHaveBeenCalledWith([{ sortKey: 'name', direction: 'ascending' }])
    expect(warn).not.toHaveBeenCalled()
  })

  it('sorts on a tap in the header cell\'s padding, outside the label row', async () => {
    const wrapper = mountSortable()
    const cell = headerCell(wrapper, 'name')
    await cell.trigger('pointerdown', { pointerType: 'touch' })
    await cell.trigger('click')
    expect(cell.attributes('aria-sort')).toBe('ascending')
  })

  it('does not sort on a mouse or pen click in the header cell\'s padding', async () => {
    const wrapper = mountSortable()
    const cell = headerCell(wrapper, 'name')
    const element = cell.element as HTMLElement
    // jsdom lays nothing out: give the cell a box with 8 px of padding.
    element.style.padding = '8px'
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(DOMRect.fromRect({ x: 0, y: 0, width: 120, height: 40 }))
    for (const pointerType of ['mouse', 'pen']) {
      await cell.trigger('pointerdown', { pointerType })
      await cell.trigger('click', { clientX: 4, clientY: 20 })
      expect(cell.attributes('aria-sort')).toBeUndefined()
    }
    // The content box outside the label row is the cell's own.
    await cell.trigger('pointerdown', { pointerType: 'mouse' })
    await cell.trigger('click', { clientX: 100, clientY: 20 })
    expect(cell.attributes('aria-sort')).toBe('ascending')
  })

  it('does not sort when a resize drag ends inside the header cell', async () => {
    const columns: TableColumn[] = [
      { key: 'name', header: 'Name', sortable: true },
      { key: 'age', header: 'Age', sortable: true },
    ]
    const wrapper = mountSortable({
      columns,
      extraPlugins: () => ({ resize: useTableColumnResize({ columns }) }),
    })
    const cell = headerCell(wrapper, 'name')
    await cell.get('[role="separator"]').trigger('pointerdown')
    await cell.trigger('click')
    expect(cell.attributes('aria-sort')).toBeUndefined()
  })

  it('puts only safe column data attributes on its own Sort button and preserves sorting', async () => {
    const onSortChange = vi.fn()
    const wrapper = mountSortable({
      onSortChange,
      columns: [
        {
          key: 'name',
          header: 'Name',
          sortable: {
            buttonDataAttributes: {
              'data-testid': 'sort-name',
              'data-logging-label': 'list.sort.name',
              'data-variant': 'primary',
              'data-size': 'lg',
              'data-elevation': 'high',
              'data-astryx-press': 'caller',
              'data-Variant': 'secondary',
              'data-ASTRYX-press-group-item': 'caller',
            },
          },
        },
        { key: 'age', header: 'Age', sortable: true },
      ],
    })
    const button = sortButton(wrapper, 'name')
    const cell = headerCell(wrapper, 'name')
    expect(button.attributes('data-testid')).toBe('sort-name')
    expect(button.attributes('data-logging-label')).toBe('list.sort.name')
    expect(button.attributes('data-variant')).toBe('ghost')
    expect(button.attributes('data-size')).toBe('sm')
    expect(button.attributes('data-elevation')).toBe('none')
    expect(button.attributes('data-astryx-pressable')).toBe('')
    expect(button.attributes('data-astryx-press')).not.toBe('caller')
    expect(button.attributes('data-astryx-press-group-item')).toBeUndefined()
    expect(cell.attributes('data-testid')).toBeUndefined()
    expect(cell.attributes('data-logging-label')).toBeUndefined()
    expect(sortButton(wrapper, 'age').attributes('data-logging-label')).toBeUndefined()

    await button.trigger('click')
    expect(onSortChange).toHaveBeenCalledTimes(1)
    expect(cell.attributes('aria-sort')).toBe('ascending')
  })

  it('names each Sort button by its own column when two columns share a sort key', async () => {
    const wrapper = mountSortable({
      columns: [
        { key: 'name', header: 'Name', sortable: { sortKey: 'person' } },
        { key: 'age', header: 'Age', sortable: { sortKey: 'person' } },
      ],
    })
    const nameOf = (key: string) => wrapper.get(`#${sortButton(wrapper, key).attributes('aria-labelledby')}`).text()
    expect([nameOf('name'), nameOf('age')]).toEqual(['Name', 'Age'])
    await headerCell(wrapper, 'age').get('.astryx-table__header-label').trigger('click')
    expect(headerCell(wrapper, 'age').attributes('aria-sort')).toBe('ascending')
  })

  it('sorts on a press that starts on a divider inside the header', async () => {
    const wrapper = mountSortable({
      columns: [{ key: 'name', header: () => h('span', ['Name ', h(Divider, { orientation: 'vertical' })]), sortable: true }],
    })
    const divider = headerCell(wrapper, 'name').get('.astryx-table__header-label [role="separator"]')
    await divider.trigger('pointerdown')
    await divider.trigger('click')
    expect(headerCell(wrapper, 'name').attributes('aria-sort')).toBe('ascending')
  })
})

describe('the column filter trigger in a header cell', () => {
  const fields = [
    { key: 'name', label: 'Name', type: 'string' as const },
    { key: 'age', label: 'Age', type: 'number' as const },
  ]
  const filterColumns: TableColumn[] = [
    { key: 'name', header: 'Name', filter: 'name', sortable: true },
    { key: 'age', header: 'Age', filter: 'age', sortable: true },
  ]

  it('is a ghost icon-only button in the header control box, accented when a filter is set', () => {
    const wrapper = mountSortable({
      columns: filterColumns,
      extraPlugins: () => ({
        filter: useTableFiltering(() => ({ filters: { age: 30 }, onFilterChange: () => {}, fields })),
      }),
    })
    const [name, age] = wrapper.findAll('.astryx-table__filter-trigger')
    expect(name!.classes()).toEqual(expect.arrayContaining(['astryx-button', 'astryx-table__header-control']))
    expect(name!.attributes('data-variant')).toBe('ghost')
    expect(name!.attributes('data-icon-only')).toBe('true')
    expect(name!.attributes('aria-label')).toBe('Filter Name')
    expect(name!.attributes('data-active')).toBeUndefined()
    expect(age!.attributes('data-active')).toBe('true')
  })

  it('does not sort on a click on the filter trigger', async () => {
    const onSortChange = vi.fn()
    const wrapper = mountSortable({
      columns: filterColumns,
      onSortChange,
      extraPlugins: () => ({ filter: useTableFiltering(() => ({ filters: {}, onFilterChange: () => {}, fields })) }),
    })
    await wrapper.get('.astryx-table__filter-trigger').trigger('click')
    expect(onSortChange).not.toHaveBeenCalled()
  })

  it('does not sort on a press on a filter field or the frame around its text box', async () => {
    const onSortChange = vi.fn()
    const wrapper = mountSortable({
      columns: filterColumns,
      onSortChange,
      extraPlugins: () => ({
        filter: useTableFiltering(() => ({ filters: {}, onFilterChange: () => {}, fields, variant: 'inline' })),
      }),
    })
    for (const key of ['name', 'age']) {
      const field = headerCell(wrapper, key).get('input')
      await field.trigger('click')
      // The field's frame: the box around its text box that focuses it.
      const frame = field.element.closest('.astryx-text-input, .astryx-number-input')
      expect(frame).not.toBeNull()
      frame!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    }
    expect(onSortChange).not.toHaveBeenCalled()
  })

  it('sizes both header controls to a 1.25rem box and drops the hand-made 44px touch box', () => {
    expect(tableCss).toMatch(/\.astryx-table thead \.astryx-button\.astryx-table__header-control \{\s*height: 1\.25rem;\s*flex-shrink: 0;/)
    expect(tableCss).not.toMatch(/min-height: 44px/)
    expect(tableCss).toMatch(/th:has\(\.astryx-table__header-control\) \{\s*overflow: visible;/)
  })
})

describe('a sortable header named by its cell patch', () => {
  function namingPlugin(attrs: Record<string, string>) {
    return () => ({ naming: { cellPatch: ({ kind }: { kind: string }) => kind === 'header' ? { attrs } : null } })
  }

  it('keeps the aria-labelledby a cell patch gives the header cell', () => {
    const wrapper = mountSortable({ extraPlugins: namingPlugin({ 'aria-labelledby': 'outside-title' }) })
    expect(headerCell(wrapper, 'name').attributes('aria-labelledby')).toBe('outside-title')
  })

  it('leaves the header named by the aria-label a cell patch gives it', () => {
    const wrapper = mountSortable({ extraPlugins: namingPlugin({ 'aria-label': 'Full name' }) })
    const cell = headerCell(wrapper, 'name')
    expect(cell.attributes('aria-label')).toBe('Full name')
    expect(cell.attributes('aria-labelledby')).toBeUndefined()
  })
})

describe('the sort row width', () => {
  it('grows into the header cell\'s end padding before the label cuts', () => {
    expect(tableCss).toMatch(/\.astryx-table__sort-row \{[^}]*width: max-content;\s*min-width: 100%;\s*max-width: calc\(100% \+ var\(--_table-header-end-room, 0px\)\);/)
    expect(tableCss).toMatch(/\.astryx-table th \{[^}]*--_table-header-end-room: var\(--_cell-inline/)
    expect(tableCss).toMatch(/th:where\([^)]*\)\):last-child \{\s*--_table-header-end-room: max\(var\(--container-padding-inline-end/)
  })

  it('keeps out of the end padding when another control shares the line', () => {
    expect(tableCss).toMatch(/\.astryx-table__sort-row:not\(:only-child\) \{\s*--_table-header-end-room: 0px;\s*flex: 0 1 auto;\s*min-width: 0;/)
  })
})
