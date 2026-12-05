/**
 * @file useTableTreeDataSource.test.ts
 * @input vitest（happy-dom）、Table 和手动控制结果的 loadChildren
 * @output 证明展开时加载子行、加载行和错误行、重试时焦点回到展开按钮、空结果时焦点留在格子里、
 *   已有子行不加载、resetKey 和卸载
 */

import type { VueWrapper } from '@vue/test-utils'
import type { Component } from 'vue'
import { Table } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, shallowRef } from 'vue'
import { useTableTreeDataSource } from './useTableTreeDataSource'

/** Table 是泛型组件，h() 推不出它的属性类型。 */
const TableView = Table as unknown as Component

interface Node extends Record<string, unknown> {
  id: string
  name: string
  isFolder: boolean
  children?: Node[]
}

interface Pending {
  id: string
  signal: AbortSignal
  resolve: (value: Node[]) => void
  reject: (reason: unknown) => void
}

const mounted: VueWrapper[] = []

afterEach(async () => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))
  document.body.innerHTML = ''
})

async function flush(): Promise<void> {
  await Promise.resolve()
  await nextTick()
  await nextTick()
}

function setup(data: Node[] = [
  { id: 'docs', name: 'Docs', isFolder: true },
  { id: 'readme', name: 'Readme', isFolder: false },
]) {
  const pending: Pending[] = []
  const resetKey = shallowRef('a')
  const Host = defineComponent({
    setup() {
      const files = useTableTreeDataSource<Node>(() => ({
        data,
        idKey: 'id',
        isItemExpandable: node => node.isFolder,
        loadChildren: (node, { signal }) => new Promise((resolve, reject) => pending.push({ id: node.id, signal, resolve, reject })),
        resetKey: resetKey.value,
        loadingLabel: 'Loading files',
        errorLabel: 'Files did not load',
        retryLabel: 'Try again',
      }))
      return () => h(TableView, {
        data: files.visibleData.value,
        columns: [{ key: 'name', header: 'Name' }, { key: 'id', header: 'Id' }],
        idKey: 'id',
        plugins: { tree: files.treePlugin, treeStatus: files.plugin },
      })
    },
  })
  const wrapper = mount(Host, { attachTo: document.body })
  mounted.push(wrapper)
  const expander = (name: string) => wrapper.findAll('tbody tr').find(row => row.text().includes(name))!.get('button[aria-expanded]')
  return { wrapper, pending, resetKey, expander }
}

function bodyText(wrapper: VueWrapper): string[] {
  return wrapper.findAll('tbody tr').map(row => row.text())
}

describe('useTableTreeDataSource', () => {
  it('loads the children of a row when it expands, with a busy loading row meanwhile', async () => {
    const { wrapper, pending, expander } = setup()
    await expander('Docs').trigger('click')
    await flush()
    expect(pending.map(item => item.id)).toEqual(['docs'])
    const parent = wrapper.findAll('tbody tr')[0]!
    expect(parent.attributes('aria-busy')).toBe('true')
    expect(wrapper.get('.astryx-table-tree-status').text()).toContain('Loading files')
    pending[0]!.resolve([{ id: 'guide', name: 'Guide', isFolder: false }])
    await flush()
    expect(wrapper.find('.astryx-table-tree-status').exists()).toBe(false)
    expect(wrapper.findAll('tbody tr')[0]!.attributes('aria-busy')).toBeUndefined()
    expect(bodyText(wrapper).some(text => text.includes('Guide'))).toBe(true)
  })

  it('shows loaded children again without a request, and aborts a load when the row collapses', async () => {
    const { wrapper, pending, expander } = setup()
    await expander('Docs').trigger('click')
    await flush()
    await expander('Docs').trigger('click')
    await flush()
    expect(pending[0]!.signal.aborted).toBe(true)
    await expander('Docs').trigger('click')
    await flush()
    expect(pending).toHaveLength(2)
    pending[1]!.resolve([{ id: 'guide', name: 'Guide', isFolder: false }])
    await flush()
    await expander('Docs').trigger('click')
    await flush()
    await expander('Docs').trigger('click')
    await flush()
    expect(pending).toHaveLength(2)
    expect(bodyText(wrapper).some(text => text.includes('Guide'))).toBe(true)
  })

  it('shows an error row with a retry action, and returns focus to the expander when it retries', async () => {
    const { wrapper, pending, expander } = setup()
    await expander('Docs').trigger('click')
    await flush()
    pending[0]!.reject(new Error('offline'))
    await flush()
    const status = wrapper.get('.astryx-table-tree-status')
    expect(status.text()).toContain('Files did not load')
    expect(status.attributes('aria-busy')).toBeUndefined()
    await status.findAll('button').find(button => button.text() === 'Try again')!.trigger('click')
    await flush()
    expect(document.activeElement).toBe(expander('Docs').element)
    expect(pending).toHaveLength(2)
  })

  it('removes the expander of a row whose children are empty, and keeps focus in its cell', async () => {
    const { wrapper, pending, expander } = setup()
    const button = expander('Docs')
    ;(button.element as HTMLElement).focus()
    await button.trigger('click')
    await flush()
    pending[0]!.resolve([])
    await flush()
    await flush()
    const row = wrapper.findAll('tbody tr')[0]!
    expect(row.find('button[aria-expanded]').exists()).toBe(false)
    expect(row.element.contains(document.activeElement)).toBe(true)
    expect(document.activeElement?.tagName).toBe('TD')
  })

  it('does not load rows whose children are already in the data', async () => {
    const { wrapper, pending, expander } = setup([
      { id: 'docs', name: 'Docs', isFolder: true, children: [{ id: 'guide', name: 'Guide', isFolder: false }] },
    ])
    await expander('Docs').trigger('click')
    await flush()
    expect(pending).toHaveLength(0)
    expect(bodyText(wrapper).some(text => text.includes('Guide'))).toBe(true)
  })

  it('forgets loaded children, collapses rows and aborts loads when resetKey changes', async () => {
    const { wrapper, pending, resetKey, expander } = setup()
    await expander('Docs').trigger('click')
    await flush()
    resetKey.value = 'b'
    await flush()
    expect(pending[0]!.signal.aborted).toBe(true)
    expect(wrapper.find('.astryx-table-tree-status').exists()).toBe(false)
    expect(expander('Docs').attributes('aria-expanded')).toBe('false')
  })

  it('aborts loads in flight on unmount', async () => {
    const { wrapper, pending, expander } = setup()
    await expander('Docs').trigger('click')
    await flush()
    wrapper.unmount()
    mounted.length = 0
    expect(pending[0]!.signal.aborted).toBe(true)
  })
})
