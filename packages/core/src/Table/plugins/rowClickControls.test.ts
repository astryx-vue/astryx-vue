/**
 * @file rowClickControls.test.ts
 * @input 开了「点行展开」的行展开插件和树形插件
 * @output 点行里的展开摘要、菜单勾选项 / 单选项不展开也不折叠；整张表放在可编辑区域里时点行照样展开
 */
import type { Component, VNodeChild } from 'vue'
import type { TableColumn } from '../types.js'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { pixel } from '../columnUtils.js'
import Table from '../Table.vue'
import { useTableRowExpansion } from './rowExpansion.js'
import { useTableTreeState } from './tree.js'

interface Person extends Record<string, unknown> {
  id: string
  name: string
}

const CONTROLS: Array<[string, (label: string) => VNodeChild]> = [
  ['展开摘要', label => h('details', [h('summary', { class: 'nested' }, label)])],
  ['菜单勾选项', label => h('span', { 'class': 'nested', 'role': 'menuitemcheckbox', 'aria-checked': 'false', 'tabindex': 0 }, label)],
  ['菜单单选项', label => h('span', { 'class': 'nested', 'role': 'menuitemradio', 'aria-checked': 'false', 'tabindex': 0 }, label)],
]

afterEach(() => {
  document.body.innerHTML = ''
})

/** 外面包一层 `wrap`（比如可编辑区域），里面是开了点行展开的表。 */
function mountExpansion(renderName: (label: string) => VNodeChild, editable = false) {
  return mount(defineComponent({
    setup() {
      const expanded = ref(new Set<string>())
      const expansion = useTableRowExpansion<Person>(() => ({
        expandedKeys: expanded.value,
        onToggle(key) {
          const next = new Set(expanded.value)
          if (next.has(key))
            next.delete(key)
          else
            next.add(key)
          expanded.value = next
        },
        getRowKey: person => person.id,
        renderExpanded: person => h('p', `Detail ${person.name}`),
        hasRowClickExpansion: true,
      }))
      const columns: TableColumn<Person>[] = [{ key: 'name', header: 'Name', width: pixel(160), renderCell: person => renderName(person.name) }]
      const table = () => h(Table as Component, { data: [{ id: '1', name: 'Ada' }], columns, idKey: 'id', plugins: { expansion } })
      return () => editable ? h('div', { contenteditable: 'true' }, [table()]) : table()
    },
  }), { attachTo: document.body })
}

function mountTree(renderName: (label: string) => VNodeChild, editable = false) {
  const nodes = [{ id: 'root', name: 'Root', children: [{ id: 'child', name: 'Child' }] }]
  return mount(defineComponent({
    setup() {
      const tree = useTableTreeState({ data: nodes, idKey: 'id', hasRowClickExpansion: true })
      const columns = [{ key: 'name', header: 'Name', width: pixel(180), renderCell: (row: Record<string, unknown>) => renderName(String(row.name)) }]
      const table = () => h(Table as Component, { data: tree.visibleData.value, columns, idKey: 'id', plugins: { tree: tree.plugin } })
      return () => editable ? h('div', { contenteditable: 'true' }, [table()]) : table()
    },
  }), { attachTo: document.body })
}

describe('行展开插件', () => {
  it.each(CONTROLS)('点行里的%s 不展开', async (_name, control) => {
    const wrapper = mountExpansion(control)
    await wrapper.get('.nested').trigger('click')
    expect(wrapper.find('[data-expansion-panel]').exists()).toBe(false)
  })

  it('整张表在可编辑区域里时，点行照样展开', async () => {
    const wrapper = mountExpansion(label => h('span', { class: 'cell' }, label), true)
    await wrapper.get('.cell').trigger('click')
    expect(wrapper.get('[data-expansion-panel]').text()).toContain('Detail Ada')
  })
})

describe('树形插件', () => {
  it.each(CONTROLS)('点行里的%s 不展开子行', async (_name, control) => {
    const wrapper = mountTree(control)
    await wrapper.get('.nested').trigger('click')
    expect(wrapper.text()).not.toContain('Child')
  })

  it('整张表在可编辑区域里时，点行照样展开子行', async () => {
    const wrapper = mountTree(label => h('span', { class: 'cell' }, label), true)
    await wrapper.get('.cell').trigger('click')
    expect(wrapper.text()).toContain('Child')
  })
})
