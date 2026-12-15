import type { TablePlugin, TableRowContext, TableSortState } from './types.js'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { provideAstryxLocale } from '../locale/index.js'
import { capitalize, paginateData, pixel, proportional, resolveColumnWidths, resolveTableMinWidth } from './columnUtils.js'
import { applyTableFilters, useTableFiltering, useTableFilterState } from './plugins/filtering.js'
import { useTableSelection, useTableSelectionState } from './plugins/selection.js'
import { useTableSortable, useTableSortableState } from './plugins/sortable.js'
import Table from './Table.vue'
import TableBody from './TableBody.vue'
import TableCell from './TableCell.vue'
import TableFooter from './TableFooter.vue'
import TableHeader from './TableHeader.vue'
import TableHeaderCell from './TableHeaderCell.vue'
import TableRow from './TableRow.vue'

interface Person extends Record<string, unknown> {
  id: string
  name: string
  age: number
}

const people: Person[] = [
  { id: '1', name: 'Charlie', age: 45 },
  { id: '2', name: 'Alice', age: 32 },
  { id: '3', name: 'Bob', age: 28 },
]

const columns = [
  { key: 'name', header: 'Name', width: proportional(1), sortable: true },
  { key: 'age', header: 'Age', width: pixel(80), sortable: true, align: 'end' as const },
]

describe('table column widths', () => {
  it('gives proportional columns a percentage and pixel columns a fixed floor', () => {
    const resolved = resolveColumnWidths(columns)
    expect(resolved.columns.get('name')?.style.width).toBe('100%')
    expect(resolved.columns.get('name')?.style.minWidth).toBe('120px')
    expect(resolved.columns.get('age')?.style.width).toBe('80px')
    expect(resolved.tableMinWidth).toBe(200)
  })

  it('keeps the larger of a consumer minWidth and the column floors', () => {
    expect(resolveTableMinWidth(undefined, 240)).toBe('240px')
    expect(resolveTableMinWidth(900, 240)).toBe('900px')
    expect(resolveTableMinWidth(100, 240)).toBe('240px')
    expect(resolveTableMinWidth(0, 240)).toBe('240px')
    expect(resolveTableMinWidth('900px', 240)).toBe('900px')
    expect(resolveTableMinWidth('10px', 240)).toBe('240px')
    expect(resolveTableMinWidth('0', 240)).toBe('240px')
    expect(resolveTableMinWidth('0rem', 240)).toBe('240px')
    expect(resolveTableMinWidth('', 240)).toBe('240px')
    expect(resolveTableMinWidth('60rem', 240)).toBe('max(60rem, 240px)')
    expect(resolveTableMinWidth('50%', 240)).toBe('max(50%, 240px)')
    expect(resolveTableMinWidth('calc(100% - 2rem)', 240)).toBe('max(calc(100% - 2rem), 240px)')
    expect(resolveTableMinWidth('var(--table-min)', 240)).toBe('max(var(--table-min), 240px)')
    expect(resolveTableMinWidth('auto', 240)).toBe('240px')
    expect(resolveTableMinWidth('max-content', 240)).toBe('240px')
    expect(resolveTableMinWidth('12', 240)).toBe('240px')
  })

  it('capitalizes the first character without splitting an emoji', () => {
    expect(capitalize('email')).toBe('Email')
    expect(capitalize('😀name')).toBe('😀name')
  })

  it('slices pages without reading past the ends', () => {
    expect(paginateData(people, 2, 2).map(person => person.id)).toEqual(['3'])
    expect(paginateData(people, Number.NaN, Number.NaN)).toHaveLength(3)
    expect(paginateData(people, -1, 0).map(person => person.id)).toEqual(['1'])
  })
})

describe('table', () => {
  it('renders rows, an empty state, and density on the table', () => {
    const wrapper = mount(Table, {
      props: { data: people, columns, idKey: 'id', density: 'compact' },
    })
    expect(wrapper.get('table').attributes('data-density')).toBe('compact')
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    expect(wrapper.get('th').text()).toContain('Name')

    const empty = mount(Table, { props: { data: [], columns } })
    expect(empty.get('tbody td').text()).toBe('No data')
    expect(empty.get('tbody td').attributes('colspan')).toBe('2')
  })

  it('keeps the popover filter button on the same line as the header label', () => {
    const filtered = [
      { key: 'name', header: 'Name', filter: 'name' },
      { key: 'age', header: 'Age', filter: 'age' },
    ]
    const wrapper = mount(Table, {
      props: {
        columns: filtered,
        data: people,
        idKey: 'id',
        plugins: {
          filtering: useTableFiltering({
            filters: {},
            fields: [
              { key: 'name', label: 'Name', type: 'string' },
              { key: 'age', label: 'Age', type: 'number' },
            ],
            onFilterChange: () => {},
          }),
        },
      },
    })

    const headers = wrapper.findAll('thead th .astryx-table__header')
    expect(headers).toHaveLength(2)
    for (const header of headers) {
      expect(header.find('.astryx-table__header-line .astryx-table__filter').exists()).toBe(true)
    }
  })

  it('hands the row element and row events to plugins, merging every plugin', async () => {
    const mounted: HTMLTableRowElement[] = []
    const unmounted: Array<HTMLTableRowElement | null> = []
    const seen: string[] = []
    const wrapper = mount(Table, {
      props: {
        columns,
        data: people,
        idKey: 'id',
        plugins: {
          first: {
            rowPatch: () => ({
              listeners: {
                onBlur: () => seen.push('first:blur'),
                onMouseenter: () => seen.push('first:enter'),
              },
              ref: (element) => {
                if (element)
                  mounted.push(element)
                else
                  unmounted.push(null)
              },
            }),
          },
          second: {
            rowPatch: () => ({ listeners: { onMouseenter: () => seen.push('second:enter') } }),
          },
        },
      },
    })

    expect(mounted).toHaveLength(3)
    expect(mounted[0]!.tagName).toBe('TR')
    expect(mounted[0]!.querySelector('td')).not.toBeNull()

    const firstRow = wrapper.findAll('tbody tr')[0]!
    await firstRow.trigger('mouseenter')
    expect(seen).toEqual(['first:enter', 'second:enter'])
    expect(firstRow.element).toBe(mounted[0])

    wrapper.unmount()
    expect(unmounted).toHaveLength(3)
  })

  it('tells rowPatch each row\'s key and whether the rows are a flat dataset', () => {
    const seen: TableRowContext[] = []
    const record: TablePlugin = {
      rowModel: 'flat',
      rowPatch: (_row, _index, _count, context) => {
        seen.push(context)
        return null
      },
    }
    mount(Table, { props: { columns, data: people, idKey: 'id', plugins: { record } } })
    expect(seen).toEqual([
      { key: '1', kind: 'product' },
      { key: '2', kind: 'product' },
      { key: '3', kind: 'product' },
    ])

    seen.length = 0
    const grouped: TablePlugin = { rowModel: 'grouped' }
    mount(Table, { props: { columns, data: people.map(({ id: _id, ...person }) => person) as Person[], plugins: { grouped, record } } })
    expect(seen).toEqual([
      { key: '0', kind: 'unknown' },
      { key: '1', kind: 'unknown' },
      { key: '2', kind: 'unknown' },
    ])
  })

  it('re-sorts strings when the provider locale changes', async () => {
    const rows = [
      { id: '1', name: 'z' },
      { id: '2', name: 'ä' },
    ]
    const columns = [{ key: 'name', header: 'Name', sortable: true }]
    const SortTable = defineComponent({
      setup() {
        const { sortedData, sortConfig } = useTableSortableState({
          data: rows,
          defaultSort: [{ sortKey: 'name', direction: 'ascending' as const }],
        })
        const sortable = useTableSortable(sortConfig)
        return () => h(Table, { data: sortedData.value, columns, plugins: { sortable }, idKey: 'id' })
      },
    })
    const Host = defineComponent({
      props: { locale: { type: String, required: true } },
      setup(props) {
        provideAstryxLocale(() => props.locale)
        return () => h(SortTable)
      },
    })
    const swedish = mount(Host, { props: { locale: 'sv-SE' } })
    expect(swedish.findAll('tbody tr').map(row => row.text())).toEqual(['z', 'ä'])
    const german = mount(Host, { props: { locale: 'de-DE' } })
    expect(german.findAll('tbody tr').map(row => row.text())).toEqual(['ä', 'z'])
    swedish.unmount()
    german.unmount()
  })

  it('sorts data and defaultSort that arrive as refs inside the config', () => {
    const data = ref(people)
    const defaultSort = ref<TableSortState>([{ sortKey: 'age', direction: 'ascending' }])
    const { sortedData } = useTableSortableState<Person>({ data, defaultSort })

    expect(sortedData.value.map(person => person.name)).toEqual(['Bob', 'Alice', 'Charlie'])
    data.value = [...people, { id: '4', name: 'Dan', age: 18 }]
    expect(sortedData.value.map(person => person.name)).toEqual(['Dan', 'Bob', 'Alice', 'Charlie'])
  })

  it('sorts from the header and cycles back to unsorted', async () => {
    const harness = mount({
      components: { Table },
      setup() {
        const { sortedData, sortConfig } = useTableSortableState<Person>({ data: people })
        const sortable = useTableSortable<Person>(sortConfig)
        return { sortedData, sortable, columns }
      },
      template: '<Table :data="sortedData" :columns="columns" :plugins="{ sortable }" id-key="id" />',
    })
    expect(harness.findAll('tbody td').map(cell => cell.text()).filter((_, index) => index % 2 === 0)).toEqual(['Charlie', 'Alice', 'Bob'])
    await harness.get('button').trigger('click')
    expect(harness.findAll('tbody tr td').map(cell => cell.text())[0]).toBe('Alice')
    await harness.get('button').trigger('click')
    expect(harness.findAll('tbody tr td').map(cell => cell.text())[0]).toBe('Charlie')
    await harness.get('button').trigger('click')
    expect(harness.get('th').attributes('aria-sort')).toBeUndefined()
  })

  it('names a sort button by its column and describes its multi-sort priority', async () => {
    const harness = mount({
      components: { Table },
      setup() {
        const { sortedData, sortConfig } = useTableSortableState<Person>({
          data: people,
          defaultSort: [{ sortKey: 'age', direction: 'descending' }, { sortKey: 'name', direction: 'ascending' }],
        })
        const sortable = useTableSortable<Person>(sortConfig)
        return { sortedData, sortable, columns }
      },
      template: '<Table :data="sortedData" :columns="columns" :plugins="{ sortable }" id-key="id" />',
    })
    const [name, age] = harness.findAll('th button')
    const describe = (button: typeof name) => button!.attributes('aria-describedby')!.split(' ').map(id => harness.get(`#${id}`))
    expect(name!.attributes('aria-label')).toBeUndefined()
    expect(harness.get(`#${name!.attributes('aria-labelledby')}`).text()).toBe('Name')
    expect(harness.findAll('th')[0]!.get('.astryx-table__sort-rank').text()).toBe('2')
    expect(harness.findAll('th')[1]!.attributes('aria-sort')).toBe('descending')
    const descriptions = describe(age)
    expect(descriptions.map(item => item.text())).toEqual(['Clear sort', 'Priority 1 of 2'])
    expect(descriptions.every(item => item.attributes('hidden') != null)).toBe(true)
    expect(harness.findAll('th')[0]!.get('.astryx-table__sort-rank').attributes('aria-hidden')).toBe('true')

    await name!.trigger('click')
    expect(describe(harness.findAll('th button')[0]).map(item => item.text())).toEqual(['Clear sort'])
  })

  it('selects a row and the whole page', async () => {
    const selected = ref(new Set<string>())
    const wrapper = mount({
      components: { Table },
      setup() {
        const { selectionConfig } = useTableSelectionState<Person>({
          data: people,
          idKey: 'id',
          selectedKeys: selected,
          setSelectedKeys: (keys) => {
            selected.value = keys
          },
          getRowLabel: item => item.name,
        })
        const selection = useTableSelection(selectionConfig)
        return { people, columns, selection }
      },
      template: '<Table :data="people" :columns="columns" :plugins="{ selection }" id-key="id" />',
    })
    const boxes = wrapper.findAll('input[type="checkbox"]')
    expect(boxes.length).toBeGreaterThan(1)
    await boxes[1]!.setValue(true)
    await nextTick()
    expect(selected.value.has('1')).toBe(true)
    expect(wrapper.get('tbody tr').attributes('aria-selected')).toBe('true')
  })

  it('raises a small style minWidth to the width-less column floors', () => {
    const plain = [
      { key: 'name', header: 'Name' },
      { key: 'age', header: 'Age' },
    ]
    const wrapper = mount(Table, {
      props: { data: people, columns: plain, idKey: 'id' },
      attrs: { style: { minWidth: '10px', color: 'red' } },
    })
    expect(wrapper.get('table').attributes('style')).toContain('min-width: 120px')
    const scrollStyle = wrapper.get('.astryx-table-scroll').attributes('style') ?? ''
    expect(scrollStyle).not.toContain('min-width')
    expect(scrollStyle).toContain('color: red')

    const wide = mount(Table, {
      props: { data: people, columns: plain, idKey: 'id' },
      attrs: { style: { minWidth: '900px' } },
    })
    expect(wide.get('table').attributes('style')).toContain('min-width: 900px')
  })

  it('keeps a slotted table minWidth when there are no columns to floor', () => {
    const wrapper = mount(Table, {
      attrs: { style: { minWidth: '10px' } },
      slots: { default: '<tbody><tr><td>Cell</td></tr></tbody>' },
    })
    expect(wrapper.get('table').attributes('style')).toContain('min-width: 10px')
    expect(wrapper.find('[data-scroll-content]').exists()).toBe(true)
  })

  it('contains overscroll only while the table scrolls', async () => {
    const wrapper = mount(Table, {
      props: { data: people, columns, idKey: 'id' },
      attachTo: document.body,
    })
    const viewport = wrapper.get('.astryx-table-scroll').element as HTMLElement
    const box = {
      clientWidth: 120,
      clientHeight: 40,
      scrollWidth: 120,
      scrollHeight: 40,
      scrollLeft: 0,
      scrollTop: 0,
    }
    for (const key of Object.keys(box) as (keyof typeof box)[])
      Object.defineProperty(viewport, key, { configurable: true, get: () => box[key] })

    async function remeasure(): Promise<void> {
      viewport.dispatchEvent(new Event('scroll'))
      await Promise.resolve()
      await nextTick()
    }

    await remeasure()
    await remeasure()
    expect(viewport.style.overscrollBehaviorX).toBe('auto')
    expect(viewport.hasAttribute('tabindex')).toBe(false)
    expect(viewport.getAttribute('role')).toBe('group')

    box.scrollWidth = 280
    await remeasure()
    await remeasure()
    expect(viewport.style.overscrollBehaviorX).toBe('contain')
    expect(viewport.getAttribute('tabindex')).toBe('0')
    expect(viewport.getAttribute('data-scrollable-inline')).toBe('true')

    box.scrollWidth = 120
    await remeasure()
    await remeasure()
    expect(viewport.style.overscrollBehaviorX).toBe('auto')
    expect(viewport.hasAttribute('tabindex')).toBe(false)
    wrapper.unmount()
  })

  it('keeps disabled table controls on the default cursor', () => {
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/table.css'), 'utf8')
    expect(css).not.toContain('not-allowed')
    expect(css).toContain('.astryx-table__expander:is(:disabled, [aria-disabled=\'true\'])')
    expect(css).toContain('.astryx-table thead tr:hover')
    expect(css).toContain('padding-inline-start: calc(40px + var(--_cell-inline')
  })

  it('puts the table-header, table-body and table-footer targets on their sections', () => {
    const dataMode = mount(Table, { props: { data: people, columns, label: 'People' } })
    expect(dataMode.get('thead').classes()).toContain('astryx-table-header')
    expect(dataMode.get('tbody').classes()).toContain('astryx-table-body')
    expect(dataMode.find('tfoot').exists()).toBe(false)

    const childrenMode = mount({
      components: { Table, TableHeader, TableBody, TableFooter, TableRow, TableCell },
      template: `
        <Table label="Totals">
          <TableHeader><TableRow is-header-row><TableCell>Item</TableCell></TableRow></TableHeader>
          <TableBody><TableRow><TableCell>Pens</TableCell></TableRow></TableBody>
          <TableFooter><TableRow><TableCell>Total</TableCell></TableRow></TableFooter>
        </Table>`,
    })
    expect(childrenMode.get('thead').classes()).toContain('astryx-table-header')
    expect(childrenMode.get('tbody').classes()).toContain('astryx-table-body')
    expect(childrenMode.get('tfoot').classes()).toContain('astryx-table-footer')
  })

  it('puts the table-scroll-wrapper, table-cell and table-header-cell targets on the scroll area and each cell, with the density', () => {
    const dataMode = mount(Table, { props: { data: people, columns, label: 'People', density: 'compact' } })
    expect(dataMode.get('[role="group"]').classes()).toContain('astryx-table-scroll-wrapper')
    const headers = dataMode.findAll('thead th')
    expect(headers.length).toBeGreaterThan(0)
    for (const header of headers) {
      expect(header.classes()).toContain('astryx-table-header-cell')
      expect(header.attributes('data-density')).toBe('compact')
    }
    const cells = dataMode.findAll('tbody td')
    expect(cells.length).toBeGreaterThan(0)
    for (const cell of cells) {
      expect(cell.classes()).toContain('astryx-table-cell')
      expect(cell.attributes('data-density')).toBe('compact')
    }

    const childrenMode = mount({
      components: { Table, TableHeader, TableBody, TableRow, TableCell, TableHeaderCell },
      template: `
        <Table label="Totals" density="spacious">
          <TableHeader><TableRow is-header-row><TableHeaderCell>Item</TableHeaderCell></TableRow></TableHeader>
          <TableBody><TableRow><TableCell>Pens</TableCell></TableRow></TableBody>
        </Table>`,
    })
    expect(childrenMode.get('[role="group"]').classes()).toContain('astryx-table-scroll-wrapper')
    expect(childrenMode.get('th').classes()).toContain('astryx-table-header-cell')
    expect(childrenMode.get('th').attributes('data-density')).toBe('spacious')
    expect(childrenMode.get('td').classes()).toContain('astryx-table-cell')
    expect(childrenMode.get('td').attributes('data-density')).toBe('spacious')
  })

  it('filters rows with the self-contained filter helper', () => {
    const { filters, onFilterChange } = useTableFilterState()
    onFilterChange('name', 'ali')
    expect(applyTableFilters(people, filters.value, [{ key: 'name', label: 'Name', type: 'string' }]).map(person => person.name)).toEqual(['Alice'])
  })
})
