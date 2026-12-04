import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { useTableSortable } from './plugins/sortable.js'
import Table from './Table.vue'
import TableBody from './TableBody.vue'
import TableCell from './TableCell.vue'
import TableHeader from './TableHeader.vue'
import TableHeaderCell from './TableHeaderCell.vue'
import TableRow from './TableRow.vue'

interface Row extends Record<string, unknown> {
  id: string
  name: string
}

const rows: Row[] = [{ id: '1', name: 'Alice' }]
const HEBREW = 'דוח חודשי'

function mountData(textOverflow: 'wrap' | 'truncate', header: string, sortable = false) {
  return mount(defineComponent({
    components: { Table },
    setup() {
      const sort = useTableSortable<Row>(() => ({ sort: [], onSortChange: () => {} }))
      const columns = [{ key: 'name', header, sortable }]
      return { rows, columns, plugins: sortable ? { sort } : {}, textOverflow }
    },
    template: '<Table :data="rows" :columns="columns" :plugins="plugins" :text-overflow="textOverflow" id-key="id" />',
  }))
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('a cut table heading keeps its start', () => {
  it('gives a truncating plain-text heading its own script\'s direction', () => {
    expect(mountData('truncate', 'Monthly revenue').get('.astryx-table__header-label').attributes('dir')).toBe('ltr')
    expect(mountData('truncate', HEBREW).get('.astryx-table__header-label').attributes('dir')).toBe('rtl')
    expect(mountData('truncate', `iPhone ${HEBREW}`).get('.astryx-table__header-label').attributes('dir')).toBeUndefined()
  })

  it('does the same for a sortable heading, inside its Sort control', () => {
    const wrapper = mountData('truncate', 'Monthly revenue', true)
    expect(wrapper.get('.astryx-table__sort .astryx-table__header-label').attributes('dir')).toBe('ltr')
  })

  it('leaves a wrapping heading in the page direction', () => {
    expect(mountData('wrap', 'Monthly revenue').get('.astryx-table__header-label').attributes('dir')).toBeUndefined()
  })

  it('cuts a plain-text TableHeaderCell in its own box when the table truncates', async () => {
    const make = (textOverflow: 'wrap' | 'truncate', heading: string) => mount(defineComponent({
      components: { Table, TableHeader, TableHeaderCell, TableBody, TableRow, TableCell },
      setup: () => ({ textOverflow, heading }),
      template: `<Table :text-overflow="textOverflow">
        <TableHeader><TableRow><TableHeaderCell>{{ heading }}</TableHeaderCell></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>Alice</TableCell></TableRow></TableBody>
      </Table>`,
    }))
    const truncating = make('truncate', 'Monthly revenue')
    await nextTick()
    const box = truncating.get('th .astryx-table__cut-heading')
    expect(box.attributes('dir')).toBe('ltr')
    expect(box.text()).toBe('Monthly revenue')
    expect(make('truncate', HEBREW).get('th .astryx-table__cut-heading').attributes('dir')).toBe('rtl')
    expect(make('wrap', 'Monthly revenue').find('.astryx-table__cut-heading').exists()).toBe(false)
  })
})

describe('a sortable column whose header holds a control', () => {
  it('warns once in development, naming the column', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(defineComponent({
      components: { Table },
      setup() {
        const sort = useTableSortable<Row>(() => ({ sort: [], onSortChange: () => {} }))
        const columns = [
          { key: 'name', header: () => h('span', [h('a', { href: '#help' }, 'Help')]), sortable: true },
          { key: 'id', header: 'Id', sortable: true },
        ]
        return { rows, columns, plugins: { sort } }
      },
      template: '<Table :data="rows" :columns="columns" :plugins="plugins" id-key="id" />',
    }))
    await nextTick()
    await wrapper.setProps({})
    const messages = warn.mock.calls.map(call => String(call[0])).filter(message => message.includes('holds its own control'))
    expect(messages).toHaveLength(1)
    expect(messages[0]).toContain('"name"')
  })

  it('stays quiet for a plain sortable heading', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mountData('wrap', 'Name', true)
    expect(warn.mock.calls.some(call => String(call[0]).includes('holds its own control'))).toBe(false)
  })
})
