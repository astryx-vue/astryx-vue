/**
 * @file useTableRowExpansionDataSource.test.ts
 * @input vitest（happy-dom）、Table、useTableRowExpansion 和手动控制结果的 loadContent
 * @output 证明展开时加载、再次展开不再请求、收起中止、失败重试、resetKey 重新加载、卸载中止
 */

import type { Component } from 'vue'
import { Table, useTableRowExpansion } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, shallowRef } from 'vue'
import { useTableRowExpansionDataSource } from './useTableRowExpansionDataSource'

/** Table 是泛型组件，h() 推不出它的属性类型。 */
const TableView = Table as unknown as Component

interface Row extends Record<string, unknown> {
  id: string
  name: string
}

interface Pending {
  id: string
  signal: AbortSignal
  resolve: (value: string) => void
  reject: (reason: unknown) => void
}

const rows: Row[] = [{ id: '1', name: 'Alpha' }, { id: '2', name: 'Beta' }]
const mounted: Array<{ unmount: () => void }> = []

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

function setup() {
  const pending: Pending[] = []
  const expanded = shallowRef<ReadonlySet<string>>(new Set())
  const resetKey = shallowRef('a')
  const Host = defineComponent({
    setup() {
      const details = useTableRowExpansionDataSource<Row, string>(() => ({
        getRowKey: row => row.id,
        loadContent: (row, { signal }) => new Promise((resolve, reject) => pending.push({ id: row.id, signal, resolve, reject })),
        renderContent: content => h('p', { class: 'detail' }, content),
        resetKey: resetKey.value,
        loadingLabel: 'Loading details',
        errorLabel: 'Details did not load',
        retryLabel: 'Try again',
      }))
      const expansion = useTableRowExpansion<Row>(() => ({
        expandedKeys: expanded.value,
        onToggle: (key) => {
          const next = new Set(expanded.value)
          if (next.has(key))
            next.delete(key)
          else
            next.add(key)
          expanded.value = next
        },
        getRowKey: row => row.id,
        renderExpanded: details.renderExpanded,
      }))
      return () => h(TableView, { data: rows, columns: [{ key: 'name', header: 'Name' }], idKey: 'id', plugins: { expansion } })
    },
  })
  const wrapper = mount(Host, { attachTo: document.body })
  mounted.push(wrapper)
  const toggle = async (id: string): Promise<void> => {
    const next = new Set(expanded.value)
    if (next.has(id))
      next.delete(id)
    else
      next.add(id)
    expanded.value = next
    await flush()
  }
  return { wrapper, pending, toggle, resetKey }
}

describe('useTableRowExpansionDataSource', () => {
  it('loads the content when a row expands and shows a busy loading state meanwhile', async () => {
    const { wrapper, pending, toggle } = setup()
    await toggle('1')
    expect(pending.map(item => item.id)).toEqual(['1'])
    const panel = wrapper.get('.astryx-table-row-detail')
    expect(panel.attributes('aria-busy')).toBe('true')
    expect(panel.text()).toContain('Loading details')
    pending[0]!.resolve('Alpha detail')
    await flush()
    expect(wrapper.get('.astryx-table-row-detail').attributes('aria-busy')).toBeUndefined()
    expect(wrapper.get('.detail').text()).toBe('Alpha detail')
  })

  it('shows loaded content again without a request when the row expands again', async () => {
    const { wrapper, pending, toggle } = setup()
    await toggle('1')
    pending[0]!.resolve('Alpha detail')
    await flush()
    await toggle('1')
    await toggle('1')
    expect(pending).toHaveLength(1)
    expect(wrapper.get('.detail').text()).toBe('Alpha detail')
  })

  it('aborts the load when the row collapses, and loads again when it expands again', async () => {
    const { pending, toggle } = setup()
    await toggle('1')
    await toggle('1')
    expect(pending[0]!.signal.aborted).toBe(true)
    await toggle('1')
    expect(pending).toHaveLength(2)
    expect(pending[1]!.signal.aborted).toBe(false)
  })

  it('shows the error with a retry action, and keeps focus in the panel when it retries', async () => {
    const { wrapper, pending, toggle } = setup()
    await toggle('1')
    pending[0]!.reject(new Error('offline'))
    await flush()
    const panel = wrapper.get('.astryx-table-row-detail')
    expect(panel.text()).toContain('Details did not load')
    const retry = panel.findAll('button').find(button => button.text() === 'Try again')!
    await retry.trigger('click')
    await flush()
    expect(document.activeElement).toBe(wrapper.get('.astryx-table-row-detail').element)
    expect(pending).toHaveLength(2)
    expect(wrapper.get('.astryx-table-row-detail').text()).toContain('Loading details')
  })

  it('shows a reopened row whose load failed as loading, without the old failure', async () => {
    const { wrapper, pending, toggle } = setup()
    await toggle('1')
    pending[0]!.reject(new Error('offline'))
    await flush()
    await toggle('1')
    await toggle('1')
    expect(pending).toHaveLength(2)
    expect(wrapper.get('.astryx-table-row-detail').text()).toContain('Loading details')
    expect(wrapper.get('.astryx-table-row-detail').text()).not.toContain('Details did not load')
  })

  it('loads open rows again when resetKey changes', async () => {
    const { wrapper, pending, toggle, resetKey } = setup()
    await toggle('1')
    pending[0]!.resolve('Alpha detail')
    await flush()
    resetKey.value = 'b'
    await flush()
    expect(pending).toHaveLength(2)
    expect(wrapper.get('.astryx-table-row-detail').text()).toContain('Loading details')
  })

  it('aborts loads in flight on unmount', async () => {
    const { wrapper, pending, toggle } = setup()
    await toggle('2')
    wrapper.unmount()
    mounted.length = 0
    expect(pending[0]!.signal.aborted).toBe(true)
  })
})
