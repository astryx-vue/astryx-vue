/**
 * @file externalWindow.test.ts
 * @input vitest（happy-dom）、Table 和带外部窗口的插件
 * @output 证明外部窗口代替滚动区、包上外框，并把表格、表头行、数据行和格子的属性写上去；
 *   没有外部窗口时表格照旧
 */
import type { TablePlugin } from './types.js'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { pixel } from './columnUtils.js'
import Table from './Table.vue'

type Row = Record<string, unknown> & { id: string, name: string }

const data: Row[] = [{ id: 'a', name: 'Ada' }, { id: 'b', name: 'Bo' }]
const columns = [
  { key: 'name', header: 'Name', width: pixel(80) },
  { key: 'copy', header: 'Copy', width: pixel(40) },
]

const plugin: TablePlugin<Row> = {
  rowModel: 'flat',
  unstable_externalWindow: () => ({
    ariaColIndex: position => (position === 0 ? 7 : undefined),
    table: { attrs: { 'aria-colcount': 100 }, style: { inlineSize: '80px' } },
    headerRow: { attrs: { 'aria-rowindex': 1 }, style: { blockSize: '36px' } },
    rowStyle: index => ({ blockSize: `${20 + index}px` }),
    viewport: { attrs: { 'id': 'window', 'role': 'group', 'aria-label': 'Window' }, style: { blockSize: '120px' } },
    frame: viewport => h('div', { 'data-test-frame': '' }, [viewport(), h('span', { 'data-test-bar': '' })]),
  }),
}

describe('table external window', () => {
  it('replaces the scroll area with a clipping viewport inside the plugin frame', () => {
    const wrapper = mount(Table, {
      props: { data, columns, idKey: 'id', label: 'People', rowCount: 101, rowIndexStart: 5, plugins: { window: plugin } } as never,
    })
    const frame = wrapper.get('[data-test-frame]')
    expect(frame.find('[data-test-bar]').exists()).toBe(true)
    expect(wrapper.find('.astryx-table-scroll').exists()).toBe(false)
    const viewport = frame.get('#window')
    expect(viewport.attributes('role')).toBe('group')
    expect(viewport.attributes('aria-label')).toBe('Window')
    expect((viewport.element as HTMLElement).style.overflow).toBe('clip')
    expect((viewport.element as HTMLElement).style.blockSize).toBe('120px')

    const table = viewport.get('table')
    expect(table.attributes('aria-label')).toBe('People')
    expect(table.attributes('aria-colcount')).toBe('100')
    expect(table.attributes('aria-rowcount')).toBe('101')
    expect((table.element as HTMLElement).style.inlineSize).toBe('80px')

    const header = table.get('thead tr')
    expect(header.attributes('aria-rowindex')).toBe('1')
    expect((header.element as HTMLElement).style.blockSize).toBe('36px')
    const bodyRows = table.findAll('tbody tr')
    expect(bodyRows.map(row => (row.element as HTMLElement).style.blockSize)).toEqual(['20px', '21px'])
    expect(bodyRows.map(row => row.attributes('aria-rowindex'))).toEqual(['5', '6'])
    const cells = bodyRows[0]!.findAll('td')
    expect(cells.map(cell => cell.attributes('aria-colindex'))).toEqual(['7', undefined])
    wrapper.unmount()
  })

  it('keeps the scroll area and its name without an external window', () => {
    const wrapper = mount(Table, { props: { data, columns, idKey: 'id', label: 'People' } as never })
    expect(wrapper.get('.astryx-table-scroll').attributes('aria-label')).toBe('People')
    expect(wrapper.get('table').attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('[data-external-window]').exists()).toBe(false)
    wrapper.unmount()
  })
})
