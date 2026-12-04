/**
 * @file useTableServerPagination.test.ts
 * @input vitest（happy-dom）、Table 和手动控制结果的 loadPage
 * @output 证明加载第一页、翻页、加载期间的状态（busy、变淡、停用、播报、占位行）、
 *   失败重试、总数缩小、resetKey 和每页行数、卸载中止
 */

import type { Component } from 'vue'
import type { TableServerPage, TableServerPageRequest, UseTableServerPaginationConfig } from './useTableServerPagination'
import { Pagination, Table } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, shallowRef } from 'vue'
import { useTableServerPagination } from './useTableServerPagination'

/** Table 是泛型组件，h() 推不出它的属性类型。 */
const TableView = Table as unknown as Component

interface Row extends Record<string, unknown> {
  id: string
  name: string
}

interface Pending {
  request: TableServerPageRequest
  resolve: (page: TableServerPage<Row>) => void
  reject: (reason: unknown) => void
}

const mounted: Array<{ unmount: () => void }> = []

afterEach(async () => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  // 让还排着的播报念完，不留到下一个用例。
  await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))
  document.body.innerHTML = ''
})

function rowsFor(page: number, pageSize: number, total: number): Row[] {
  const start = (page - 1) * pageSize
  return Array.from({ length: Math.max(0, Math.min(pageSize, total - start)) }, (_, index) => ({ id: String(start + index + 1), name: `Row ${start + index + 1}` }))
}

const frame = (): Promise<void> => new Promise(resolve => requestAnimationFrame(() => resolve()))
async function flush(): Promise<void> {
  await Promise.resolve()
  await nextTick()
  await nextTick()
}

function setup(options: Partial<UseTableServerPaginationConfig<Row>> = {}) {
  const pending: Pending[] = []
  const resetKey = shallowRef<unknown>(options.resetKey)
  const pageSize = shallowRef(options.pageSize ?? 2)
  let result!: ReturnType<typeof useTableServerPagination<Row>>
  const Host = defineComponent({
    setup() {
      result = useTableServerPagination<Row>(() => ({
        loadPage: request => new Promise((resolve, reject) => pending.push({ request, resolve, reject })),
        formatLoadingLabel: page => `Loading page ${page}`,
        ...options,
        resetKey: resetKey.value,
        pageSize: pageSize.value,
      }))
      return () => h(TableView, {
        data: result.data.value,
        columns: [{ key: 'name', header: 'Name' }],
        idKey: 'id',
        plugins: { pagination: result.plugin },
      })
    },
  })
  const wrapper = mount(Host, { attachTo: document.body })
  mounted.push(wrapper)
  const answer = async (index: number, total: number): Promise<void> => {
    const { request, resolve } = pending[index]!
    resolve({ rows: rowsFor(request.page, request.pageSize, total), totalItems: total })
    await flush()
  }
  return { wrapper, pending, answer, resetKey, pageSize, result: () => result }
}

describe('useTableServerPagination', () => {
  it('loads the first page and marks the table busy until it arrives, with placeholder rows and no empty state', async () => {
    const { wrapper, pending, answer } = setup()
    await flush()
    expect(pending.map(item => item.request.page)).toEqual([1])
    expect(pending[0]!.request.pageSize).toBe(2)
    expect(wrapper.get('table').attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.astryx-table__empty').exists()).toBe(false)
    expect(wrapper.findAll('.astryx-table-data-placeholders__row')).toHaveLength(2)

    await answer(0, 5)
    expect(wrapper.get('table').attributes('aria-busy')).toBeUndefined()
    expect(wrapper.findAll('tbody tr').map(row => row.text())).toEqual(['Row 1', 'Row 2'])
    expect(wrapper.find('.astryx-table-data-placeholders').exists()).toBe(false)
  })

  it('requests the page a person picks, keeps the shown rows dimmed and inert, and disables the controls meanwhile', async () => {
    const { wrapper, pending, answer, result } = setup()
    await flush()
    await answer(0, 5)
    await wrapper.get('[aria-label="Next page"], [aria-label*="Next"]').trigger('click')
    await flush()
    expect(pending.at(-1)!.request.page).toBe(2)
    const row = wrapper.get('tbody tr')
    expect(row.text()).toBe('Row 1')
    expect(row.classes()).toContain('astryx-table-data-dimmed')
    expect(row.attributes('inert')).toBeDefined()
    expect(wrapper.get('.astryx-table-data-pager__spinner[data-side="after"]').attributes('data-hidden')).toBeUndefined()
    expect(result().isLoading.value).toBe(true)

    await answer(pending.length - 1, 5)
    expect(result().page.value).toBe(2)
    expect(wrapper.findAll('tbody tr').map(item => item.text())).toEqual(['Row 3', 'Row 4'])
    expect(wrapper.get('.astryx-table-data-pager__spinner[data-side="after"]').attributes('data-hidden')).toBeDefined()
  })

  it('announces the page that loads, once per load', async () => {
    const { pending, answer } = setup()
    await flush()
    await frame()
    const polite = (): string => document.querySelector('[data-astryx-live-region="polite"]')?.textContent ?? ''
    expect(polite()).toBe('Loading page 1')
    await answer(0, 5)
    expect(pending).toHaveLength(1)
  })

  it('moves to the new last page when the total shrinks past the requested page', async () => {
    const { wrapper, pending, answer, result } = setup()
    await flush()
    await answer(0, 9)
    const pick = wrapper.findAll('button').find(button => button.text() === '5')!
    await pick.trigger('click')
    await flush()
    expect(pending.at(-1)!.request.page).toBe(5)
    pending.at(-1)!.resolve({ rows: [], totalItems: 3 })
    await flush()
    expect(pending.at(-1)!.request.page).toBe(2)
    await answer(pending.length - 1, 3)
    expect(result().page.value).toBe(2)
    expect(result().totalItems.value).toBe(3)
  })

  it('keeps the shown page when a request fails, and retries the same page', async () => {
    const { pending, answer, result } = setup()
    await flush()
    pending[0]!.reject(new Error('offline'))
    await flush()
    expect(result().error.value?.message).toBe('offline')
    expect(result().isLoading.value).toBe(false)
    result().retry()
    await flush()
    expect(pending).toHaveLength(2)
    expect(pending[1]!.request.page).toBe(1)
    expect(result().error.value).toBeNull()
    await answer(1, 5)
    expect(result().data.value).toHaveLength(2)
  })

  it('fails a page without a finite row count', async () => {
    const { pending, result } = setup()
    await flush()
    pending[0]!.resolve({ rows: [], totalItems: Number.NaN })
    await flush()
    expect(result().error.value?.message).toContain('totalItems')
    expect(pending).toHaveLength(1)
  })

  it('starts again from the first page when resetKey or the page size changes, and aborts the request in flight', async () => {
    const { pending, answer, resetKey, pageSize } = setup({ resetKey: 'a' })
    await flush()
    await answer(0, 9)
    resetKey.value = 'b'
    await flush()
    expect(pending.at(-1)!.request.page).toBe(1)
    pageSize.value = 3
    await flush()
    expect(pending[1]!.request.signal.aborted).toBe(true)
    expect(pending.at(-1)!.request).toMatchObject({ page: 1, pageSize: 3 })
  })

  it('loads page 1 once, at the new size, when a person picks a page size', async () => {
    let size!: { value: number }
    const picked: number[] = []
    const harness = setup({
      pagination: {
        pageSizeOptions: [2, 5],
        onPageSizeChange: (next) => {
          picked.push(next)
          size.value = next
        },
      },
    })
    size = harness.pageSize
    await flush()
    await harness.answer(0, 9)
    const before = harness.pending.length
    const pager = harness.wrapper.findComponent(Pagination)
    pager.vm.$emit('update:pageSize', 5)
    pager.vm.$emit('update:page', 1)
    await flush()
    expect(picked).toEqual([5])
    expect(harness.pending.slice(before).map(item => item.request)).toMatchObject([{ page: 1, pageSize: 5 }])
  })

  it('aborts the request in flight on unmount', async () => {
    const { wrapper, pending } = setup()
    await flush()
    wrapper.unmount()
    mounted.length = 0
    expect(pending[0]!.request.signal.aborted).toBe(true)
  })
})
