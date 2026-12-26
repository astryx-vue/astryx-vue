import type { TableColumn } from '../../types.js'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { tableAccessibilityGrid } from '../../index.js'
import Table from '../../Table.vue'
import { useTableGroupedRows } from '../groupedRows.js'
import { useTableRowExpansion } from '../rowExpansion.js'
import { useTableSelection, useTableSelectionState } from '../selection.js'
import { useTableTreeData } from '../tree.js'
import { useTableRowsVirtualization } from '../virtualization.js'

type Row = Record<string, unknown>

const people: Row[] = [
  { id: '1', name: 'Alice', group: 'Core' },
  { id: '2', name: 'Bob', group: 'Core' },
  { id: '3', name: 'Carol', group: 'Ops' },
]

const columns: TableColumn<Row>[] = [
  { key: 'name', header: 'Name' },
  {
    key: 'actions',
    header: 'Actions',
    renderCell: row => h('div', [
      h('button', { type: 'button', class: `edit-${String(row.id)}` }, 'Edit'),
      h('button', { type: 'button', class: `delete-${String(row.id)}` }, 'Delete'),
    ]),
  },
]

async function flushMicrotasks(): Promise<void> {
  await nextTick()
  await Promise.resolve()
  await Promise.resolve()
}

function keydown(target: Element, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true, ...init })
  target.dispatchEvent(event)
  return event
}

let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  warn.mockRestore()
  document.body.innerHTML = ''
})

describe('tableAccessibilityGrid', () => {
  it('activates role="grid", forwards aria-label, and maintains a single roving Tab stop', async () => {
    const wrapper = mount(Table, {
      props: { data: people, columns, idKey: 'id', accessibility: tableAccessibilityGrid },
      attrs: { 'aria-label': 'People' },
      attachTo: document.body,
    })
    await flushMicrotasks()

    const table = wrapper.get('table')
    expect(table.attributes('role')).toBe('grid')
    expect(table.attributes('aria-label')).toBe('People')

    const rows = wrapper.findAll('tbody tr').map(r => r.element as HTMLTableRowElement)
    expect(rows).toHaveLength(3)
    expect(rows.map(r => r.getAttribute('tabindex'))).toEqual(['0', '-1', '-1'])
    expect(rows[0]!.hasAttribute('data-grid-row')).toBe(true)

    const cells = rows[0]!.querySelectorAll('td')
    expect(cells[0]!.getAttribute('data-grid-cell')).toBe('first')
    expect(cells[1]!.getAttribute('data-grid-cell')).toBe('last')

    // Managed inline controls are removed from the Tab order.
    expect(rows[0]!.querySelector('.edit-1')!.getAttribute('tabindex')).toBe('-1')
    expect(rows[0]!.querySelector('.delete-1')!.getAttribute('tabindex')).toBe('-1')

    wrapper.unmount()
  })

  it('supports ArrowDown, ArrowUp, Home, End, PageDown, PageUp and leaves Enter/Space unprevented', async () => {
    const wrapper = mount(Table, {
      props: { data: people, columns, idKey: 'id', accessibility: tableAccessibilityGrid },
      attrs: { 'aria-label': 'People' },
      attachTo: document.body,
    })
    await flushMicrotasks()

    const rows = wrapper.findAll('tbody tr').map(r => r.element as HTMLTableRowElement)
    rows[0]!.focus()
    expect(document.activeElement).toBe(rows[0])

    expect(keydown(rows[0]!, 'ArrowDown').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(rows[1])
    expect(rows.map(r => r.getAttribute('tabindex'))).toEqual(['-1', '0', '-1'])

    expect(keydown(rows[1]!, 'End').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(rows[2])

    expect(keydown(rows[2]!, 'Home').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(rows[0])

    expect(keydown(rows[0]!, 'PageDown').defaultPrevented).toBe(true)
    expect(document.activeElement).not.toBe(rows[0])

    expect(keydown(document.activeElement!, 'PageUp').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(rows[0])

    // Enter and Space are never prevented on a row.
    expect(keydown(rows[0]!, 'Enter').defaultPrevented).toBe(false)
    expect(keydown(rows[0]!, ' ').defaultPrevented).toBe(false)

    wrapper.unmount()
  })

  it('enters and exits row controls along inline direction in LTR and RTL, with Escape returning to row', async () => {
    const wrapper = mount(Table, {
      props: { data: people, columns, idKey: 'id', accessibility: tableAccessibilityGrid },
      attrs: { 'aria-label': 'People' },
      attachTo: document.body,
    })
    await flushMicrotasks()

    const row = wrapper.get('tbody tr').element as HTMLTableRowElement
    const edit = row.querySelector('.edit-1') as HTMLButtonElement
    const del = row.querySelector('.delete-1') as HTMLButtonElement
    row.focus()

    keydown(row, 'ArrowRight')
    expect(document.activeElement).toBe(edit)

    keydown(edit, 'ArrowRight')
    expect(document.activeElement).toBe(del)

    keydown(del, 'ArrowLeft')
    expect(document.activeElement).toBe(edit)

    keydown(edit, 'ArrowLeft')
    expect(document.activeElement).toBe(row)

    keydown(row, 'ArrowRight')
    keydown(edit, 'ArrowRight')
    expect(document.activeElement).toBe(del)
    keydown(del, 'Escape')
    expect(document.activeElement).toBe(row)

    // Flip to RTL: ArrowLeft enters controls, ArrowRight steps back.
    const tableEl = wrapper.get('table').element as HTMLTableElement
    tableEl.setAttribute('dir', 'rtl')
    tableEl.style.direction = 'rtl'
    keydown(row, 'ArrowLeft')
    expect(document.activeElement).toBe(edit)
    keydown(edit, 'ArrowRight')
    expect(document.activeElement).toBe(row)

    wrapper.unmount()
  })

  it('lets editable controls keep their arrow keys and moves between row controls with Tab', async () => {
    const editableColumns: TableColumn<Row>[] = [
      {
        key: 'name',
        header: 'Name',
        renderCell: row => h('div', [
          h('input', { type: 'text', class: `input-${String(row.id)}`, value: String(row.name) }),
          h('button', { type: 'button', class: `save-${String(row.id)}` }, 'Save'),
        ]),
      },
    ]
    const wrapper = mount(Table, {
      props: { data: people.slice(0, 1), columns: editableColumns, idKey: 'id', accessibility: tableAccessibilityGrid },
      attrs: { 'aria-label': 'Editable' },
      attachTo: document.body,
    })
    await flushMicrotasks()

    const row = wrapper.get('tbody tr').element as HTMLTableRowElement
    const input = row.querySelector('.input-1') as HTMLInputElement
    const save = row.querySelector('.save-1') as HTMLButtonElement
    expect(row.querySelector('td')!.getAttribute('data-grid-cell')).toBe('only')

    row.focus()
    keydown(row, 'ArrowRight')
    expect(document.activeElement).toBe(input)

    // Editable control keeps its own arrow keys.
    expect(keydown(input, 'ArrowRight').defaultPrevented).toBe(false)
    expect(keydown(input, 'ArrowDown').defaultPrevented).toBe(false)
    expect(keydown(input, 'Home').defaultPrevented).toBe(false)

    // Tab moves to the next control in the row; Shift+Tab moves back.
    expect(keydown(input, 'Tab').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(save)
    expect(keydown(save, 'Tab', { shiftKey: true }).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)

    // Escape returns focus to the row.
    expect(keydown(input, 'Escape').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(row)

    wrapper.unmount()
  })

  it('discovers and manages focusable controls inside open shadow roots', async () => {
    const host = document.createElement('div')
    const shadow = host.attachShadow({ mode: 'open' })
    const shadowBtn = document.createElement('button')
    shadowBtn.textContent = 'Shadow'
    shadow.appendChild(shadowBtn)

    const shadowColumns: TableColumn<Row>[] = [
      {
        key: 'name',
        header: 'Name',
        renderCell: () => h('div', { class: 'shadow-mount' }),
      },
    ]
    const wrapper = mount(Table, {
      props: { data: people.slice(0, 1), columns: shadowColumns, idKey: 'id', accessibility: tableAccessibilityGrid },
      attrs: { 'aria-label': 'Shadow' },
      attachTo: document.body,
    })
    wrapper.get('.shadow-mount').element.appendChild(host)
    await flushMicrotasks()

    expect(shadowBtn.getAttribute('tabindex')).toBe('-1')
    const row = wrapper.get('tbody tr').element as HTMLTableRowElement
    row.focus()
    keydown(row, 'ArrowRight')
    expect(shadow.activeElement).toBe(shadowBtn)

    keydown(shadowBtn, 'Escape')
    expect(document.activeElement).toBe(row)

    wrapper.unmount()
    expect(shadowBtn.getAttribute('tabindex')).toBeNull()
  })

  it('repairs focus and restores control tabindex when the focused row is removed', async () => {
    const list = ref([...people])
    const wrapper = mount(defineComponent({
      setup: () => () => h(Table, {
        'data': list.value,
        'columns': columns,
        'idKey': 'id',
        'accessibility': tableAccessibilityGrid,
        'aria-label': 'People',
      }),
    }), { attachTo: document.body })
    await flushMicrotasks()

    const firstRow = wrapper.findAll('tbody tr')[0]!.element as HTMLTableRowElement
    const firstBtn = firstRow.querySelector('.edit-1') as HTMLButtonElement
    firstRow.focus()
    expect(firstBtn.getAttribute('tabindex')).toBe('-1')

    list.value = list.value.slice(1)
    await flushMicrotasks()

    expect(firstBtn.getAttribute('tabindex')).toBeNull()
    const remaining = wrapper.findAll('tbody tr').map(r => r.element as HTMLTableRowElement)
    expect(remaining).toHaveLength(2)
    expect(document.activeElement).toBe(remaining[0])
    expect(remaining[0]!.getAttribute('tabindex')).toBe('0')

    wrapper.unmount()
  })

  it('marks aria-multiselectable="true" and aria-selected="false" with useTableSelection', async () => {
    const selected = ref(new Set(['1']))
    const wrapper = mount(defineComponent({
      setup() {
        const { selectionConfig } = useTableSelectionState<Row>({
          data: () => people,
          idKey: 'id',
          selectedKeys: selected,
          setSelectedKeys: (next) => { selected.value = next },
          getIsItemSelectable: row => row.id !== '3',
        })
        return () => h(Table, {
          'data': people,
          'columns': [{ key: 'name', header: 'Name' }],
          'idKey': 'id',
          'accessibility': tableAccessibilityGrid,
          'plugins': { selection: useTableSelection(selectionConfig) },
          'aria-label': 'People',
        })
      },
    }))
    await flushMicrotasks()

    expect(wrapper.get('table').attributes('aria-multiselectable')).toBe('true')
    const rows = wrapper.findAll('tbody tr')
    expect(rows[0]!.attributes('aria-selected')).toBe('true')
    expect(rows[1]!.attributes('aria-selected')).toBe('false')
    expect(rows[2]!.attributes('aria-selected')).toBeUndefined()
  })

  it('stays inert and warns in dev for duplicate keys, tree, detail, grouped, virtualization, and caller role', async () => {
    const cases: Array<[string, Record<string, unknown>, Record<string, unknown>?]> = [
      ['duplicate keys', { data: [{ id: '1', name: 'A' }, { id: '1', name: 'B' }], idKey: 'id' }],
      [
        'tree rows',
        {
          plugins: {
            tree: useTableTreeData<Row>({
              getRowMeta: () => undefined,
              onToggleItem: () => {},
              hasExpandableRows: false,
            }),
          },
        },
      ],
      [
        'row expansion',
        {
          plugins: {
            expand: useTableRowExpansion<Row>({
              expandedKeys: new Set(),
              onToggle: () => {},
              getRowKey: row => String(row.id),
              renderExpanded: () => 'detail',
            }),
          },
        },
      ],
      [
        'grouped rows',
        {
          plugins: {
            group: useTableGroupedRows<Row>({
              data: people,
              groupBy: row => String(row.group ?? 'All'),
              collapsedGroups: new Set(),
              onToggleGroup: () => {},
            }).plugin,
          },
        },
      ],
      [
        'row virtualization',
        { plugins: { rows: useTableRowsVirtualization<Row>({ rowHeight: 40, initialViewportHeight: 200 }) } },
      ],
      ['caller role', {}, { role: 'presentation' }],
    ]

    for (const [label, extraProps, extraAttrs] of cases) {
      warn.mockClear()
      const wrapper = mount(Table, {
        props: {
          data: people,
          columns: [{ key: 'name', header: 'Name' }],
          idKey: 'id',
          accessibility: tableAccessibilityGrid,
          ...extraProps,
        },
        attrs: { 'aria-label': 'People', ...extraAttrs },
      })
      await flushMicrotasks()
      expect(wrapper.get('table').attributes('role'), label).not.toBe('grid')
      expect(warn, label).toHaveBeenCalled()
      wrapper.unmount()
    }
  })

  it('defines inset focus ring rules for grouped-rows chevron and grid rows in table.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/table.css'), 'utf8')
    expect(css).toContain('.astryx-table__group-chevron:focus-visible')
    expect(css).toContain('outline-offset: calc(-1 * var(--astryx-focus-outline-width, 2px));')
    expect(css).toContain('.astryx-table-row[data-grid-row]:focus-visible')
    expect(css).toContain('@media (forced-colors: active)')
  })
})
