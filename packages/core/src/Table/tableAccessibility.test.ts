import type { TableAccessibilityModule, TablePlugin } from './types.js'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { useTableRowsVirtualization } from './plugins/virtualization.js'
import Table from './Table.vue'
import { hasUniqueStringRowKeys } from './tableAccessibility.js'

type Row = Record<string, unknown>

const rows: Row[] = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
]

const columns = [{ key: 'name', header: 'Name' }]

function makeModule(mode: 'grid' | 'treeGrid', role = mode === 'grid' ? 'grid' : 'treegrid'): TableAccessibilityModule {
  return {
    mode,
    plugin: () => ({
      rowModel: 'flat',
      rowPatch: () => ({ attrs: { 'data-a11y-mode': mode, 'data-role': role } }),
    }),
  }
}

let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  warn.mockRestore()
})

describe('table accessibility slot', () => {
  it('activates a valid module passed via accessibility prop', () => {
    const wrapper = mount(Table, {
      props: { data: rows, columns, label: 'Users', accessibility: makeModule('grid') },
    })
    expect(wrapper.get('tbody tr').attributes('data-a11y-mode')).toBe('grid')
  })

  it('ignores plugin default module when accessibility={null}', () => {
    const plugin: TablePlugin<Row> = {
      accessibility: { defaultModule: makeModule('grid') },
    }
    const wrapper = mount(Table, {
      props: { data: rows, columns, label: 'Users', plugins: { grid: plugin }, accessibility: null },
    })
    expect(wrapper.get('tbody tr').attributes('data-a11y-mode')).toBeUndefined()
  })

  it('warns when plugin defaults disagree on mode', () => {
    const p1: TablePlugin<Row> = { accessibility: { defaultModule: makeModule('grid') } }
    const p2: TablePlugin<Row> = { accessibility: { defaultModule: makeModule('treeGrid') } }
    const wrapper = mount(Table, {
      props: { data: rows, columns, label: 'Users', plugins: { first: p1, second: p2 } },
    })
    expect(wrapper.get('tbody tr').attributes('data-a11y-mode')).toBe('grid')
    expect(warn.mock.calls.some((call: unknown[]) => String(call[0]).includes('conflicting default accessibility modules'))).toBe(true)
  })

  it('remounts when switching accessibility module mode', async () => {
    const active = ref<TableAccessibilityModule | null>(makeModule('grid'))
    const wrapper = mount(defineComponent({
      setup: () => () => h(Table, { data: rows, columns, label: 'Users', accessibility: active.value }),
    }))
    expect(wrapper.get('tbody tr').attributes('data-a11y-mode')).toBe('grid')

    active.value = makeModule('treeGrid')
    await nextTick()
    expect(wrapper.get('tbody tr').attributes('data-a11y-mode')).toBe('treeGrid')
  })

  it('stays inert with row virtualization and warns in dev', () => {
    const wrapper = mount(Table, {
      props: {
        data: rows,
        columns,
        label: 'Users',
        accessibility: makeModule('grid'),
        plugins: { rows: useTableRowsVirtualization<Row>({ rowHeight: 40, initialViewportHeight: 200 }) },
      },
    })
    expect(wrapper.get('tbody tr').attributes('data-a11y-mode')).toBeUndefined()
    expect(warn.mock.calls.some((call: unknown[]) => String(call[0]).includes('row virtualization'))).toBe(true)
  })

  it('treats colliding numeric and string keys as non-unique', () => {
    expect(hasUniqueStringRowKeys([{ id: 0, name: 'A' }, { id: '0', name: 'B' }], 'id')).toBe(false)
    expect(hasUniqueStringRowKeys([{ id: '0', name: 'A' }, { id: '1', name: 'B' }], 'id')).toBe(true)
  })

  it('warns when an active accessibility module has no accessible name', () => {
    mount(Table, {
      props: { data: rows, columns, accessibility: makeModule('grid') },
    })
    expect(warn.mock.calls.some((call: unknown[]) => String(call[0]).includes('accessible name'))).toBe(true)
  })
})
