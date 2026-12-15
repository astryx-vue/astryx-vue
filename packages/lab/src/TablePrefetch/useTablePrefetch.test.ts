/**
 * @file useTablePrefetch.test.ts
 * @input vitest（happy-dom）、core 的 Table 和手动推进的计时器
 * @output 证明停住的指针和焦点按延迟报告、按下立即报告、触屏只在落下的行上抬起才报告、
 *   每条数据只报告一次直到预取失败、按格子报告列 key、别的行结构下不报告、停用和卸载时取消等待
 */

import type { TableColumn, TablePlugin } from '@astryx-vue/core'
import type { VueWrapper } from '@vue/test-utils'
import type { Component } from 'vue'
import type { TablePrefetchRequest, UseTablePrefetchOptions } from './index'
import { Table, useTableGroupedRows } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, shallowRef } from 'vue'
import { useTablePrefetch } from './index'

/** Table 是泛型组件，h() 推不出它的属性类型。 */
const TableView = Table as unknown as Component

interface Row extends Record<string, unknown> {
  id?: string
  name: string
  status: string
}

const rows: Row[] = [
  { id: 'a', name: 'Ana', status: 'Open' },
  { id: 'b', name: 'Bruno', status: 'Closed' },
]

const onOpen = vi.fn()

const columns: TableColumn<Row>[] = [
  { key: 'name', header: 'Name', renderCell: row => h('button', { type: 'button', onClick: () => onOpen(row.id) }, row.name) },
  { key: 'status', header: 'Status' },
]

interface FixtureProps extends Partial<UseTablePrefetchOptions<Row>> {
  data?: Row[]
  extraPlugins?: Record<string, TablePlugin<Row>>
}

const mounted: VueWrapper[] = []
/** 最近一次指针事件落在的元素。happy-dom 不排版，命中测试默认答它，相当于手指就在它上面。 */
let pointed: Element | null = null

function setup(initial: FixtureProps & Pick<UseTablePrefetchOptions<Row>, 'onPrefetch'>) {
  const props = shallowRef<FixtureProps & Pick<UseTablePrefetchOptions<Row>, 'onPrefetch'>>(initial)
  const Host = defineComponent({
    setup() {
      const prefetch = useTablePrefetch<Row>(() => {
        const { data: _data, extraPlugins: _extra, ...options } = props.value
        return options
      })
      return () => h(TableView, {
        data: props.value.data ?? rows,
        columns,
        idKey: 'id',
        plugins: { ...props.value.extraPlugins, prefetch },
      })
    },
  })
  const wrapper = mount(Host, { attachTo: document.body })
  mounted.push(wrapper)
  return {
    wrapper,
    async update(next: Partial<FixtureProps>) {
      props.value = { ...props.value, ...next }
      await nextTick()
    },
  }
}

function pointer(
  type: 'pointerover' | 'pointerout' | 'pointerdown' | 'pointerup' | 'pointercancel',
  target: Element,
  { pointerType = 'mouse', pointerId = 1, relatedTarget = null, button = 0 }: {
    pointerType?: string
    pointerId?: number
    relatedTarget?: Element | null
    button?: number
  } = {},
): void {
  pointed = target
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, relatedTarget, button })
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  Object.defineProperty(event, 'pointerId', { value: pointerId })
  target.dispatchEvent(event)
}

function cell(text: string): HTMLElement {
  const element = [...document.querySelectorAll('td')].find(td => td.textContent === text)
  if (element == null)
    throw new Error(`no cell holds "${text}"`)
  return element
}

function button(name: string): HTMLButtonElement {
  const element = [...document.querySelectorAll('button')].find(node => node.textContent === name)
  if (element == null)
    throw new Error(`no button named "${name}"`)
  return element
}

function request(id: string, trigger: TablePrefetchRequest<Row>['trigger'], columnKey?: string) {
  return {
    item: rows.find(row => row.id === id),
    rowKey: id,
    trigger,
    ...(columnKey == null ? null : { columnKey }),
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  onOpen.mockClear()
  vi.spyOn(document, 'elementFromPoint').mockImplementation(() => pointed)
})

afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('useTablePrefetch', () => {
  it('reports a row after the pointer rests on it for the delay', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    pointer('pointerover', cell('Open'))
    vi.advanceTimersByTime(149)
    expect(onPrefetch).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onPrefetch).toHaveBeenCalledTimes(1)
    expect(onPrefetch).toHaveBeenCalledWith(request('a', 'hover'))
  })

  it('cancels the report when the pointer leaves the row first', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch, delay: 100 })
    pointer('pointerover', cell('Open'))
    vi.advanceTimersByTime(50)
    pointer('pointerout', cell('Open'), { relatedTarget: document.body })
    vi.advanceTimersByTime(500)
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('keeps one wait while the pointer moves between cells of a row, and reports only the row it rests on', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch, delay: 100 })
    pointer('pointerover', cell('Open'))
    vi.advanceTimersByTime(60)
    pointer('pointerout', cell('Open'), { relatedTarget: button('Ana') })
    pointer('pointerover', button('Ana'))
    vi.advanceTimersByTime(40)
    expect(onPrefetch.mock.calls).toEqual([[request('a', 'hover')]])

    pointer('pointerover', cell('Closed'))
    vi.advanceTimersByTime(60)
    pointer('pointerout', cell('Closed'), { relatedTarget: document.body })
    vi.advanceTimersByTime(500)
    expect(onPrefetch).toHaveBeenCalledTimes(1)
  })

  it('reports a press at once and does not report the same row again', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    pointer('pointerover', cell('Open'))
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch.mock.calls).toEqual([[request('a', 'press')]])
    vi.advanceTimersByTime(1000)
    expect(onPrefetch).toHaveBeenCalledTimes(1)
  })

  it('does not treat a touch or a secondary button as hover or press intent', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    pointer('pointerover', cell('Open'), { pointerType: 'touch' })
    vi.advanceTimersByTime(1000)
    pointer('pointerdown', cell('Open'), { button: 2 })
    pointer('pointerdown', cell('Open'), { pointerType: 'touch' })
    expect(onPrefetch).not.toHaveBeenCalled()
    pointer('pointerup', cell('Open'), { pointerType: 'touch' })
    expect(onPrefetch).toHaveBeenCalledWith(request('a', 'press'))
  })

  it('does not report a touch that turns into a scroll or lifts on another row', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    pointer('pointerdown', cell('Open'), { pointerType: 'touch' })
    pointer('pointercancel', cell('Open'), { pointerType: 'touch' })
    pointer('pointerup', cell('Open'), { pointerType: 'touch' })
    pointer('pointerdown', cell('Closed'), { pointerType: 'touch', pointerId: 2 })
    pointer('pointerup', cell('Open'), { pointerType: 'touch', pointerId: 2 })
    pointer('pointerdown', cell('Open'), { pointerType: 'touch', pointerId: 3 })
    pointer('pointerup', cell('Open'), { pointerType: 'touch', pointerId: 4 })
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('reports each finger that lifts on the row it landed on', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    pointer('pointerdown', cell('Open'), { pointerType: 'touch', pointerId: 1 })
    pointer('pointerdown', cell('Closed'), { pointerType: 'touch', pointerId: 2 })
    pointer('pointerup', cell('Open'), { pointerType: 'touch', pointerId: 1 })
    pointer('pointerup', cell('Closed'), { pointerType: 'touch', pointerId: 2 })
    expect(onPrefetch.mock.calls).toEqual([[request('a', 'press')], [request('b', 'press')]])
  })

  it('reads the row under the finger when a touch lifts, and reports none off every element', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    // 触摸一直被落下的元素捕获，抬起事件总是发在第一格上，不管手指移到了哪里。
    const under = vi.mocked(document.elementFromPoint).mockImplementation(() => cell('Closed'))
    pointer('pointerdown', cell('Open'), { pointerType: 'touch' })
    pointer('pointerup', cell('Open'), { pointerType: 'touch' })
    under.mockImplementation(() => null)
    pointer('pointerdown', cell('Open'), { pointerType: 'touch' })
    pointer('pointerup', cell('Open'), { pointerType: 'touch' })
    expect(onPrefetch).not.toHaveBeenCalled()

    under.mockImplementation(() => cell('Open'))
    pointer('pointerdown', cell('Open'), { pointerType: 'touch' })
    pointer('pointerup', cell('Open'), { pointerType: 'touch' })
    expect(onPrefetch).toHaveBeenCalledWith(request('a', 'press'))
  })

  it('reports no row beside a plugin that patches rows without declaring a flat row model', () => {
    const onPrefetch = vi.fn()
    const undeclared: TablePlugin<Row> = { cellPatch: () => null }
    setup({ onPrefetch, extraPlugins: { undeclared } })
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('reports no row when Table cannot tell data rows from the group headers it adds', () => {
    const onPrefetch = vi.fn()
    const Grouped = defineComponent({
      setup() {
        const prefetch = useTablePrefetch<Row>({ onPrefetch })
        const grouped = useTableGroupedRows<Row>({
          data: rows,
          groupBy: row => row.status,
          collapsedGroups: new Set(),
          onToggleGroup: () => {},
          getRowKey: row => row.id ?? '',
        })
        return () => h(TableView, { data: grouped.data.value, columns, idKey: grouped.idKey, plugins: { grouped: grouped.plugin, prefetch } })
      },
    })
    mounted.push(mount(Grouped, { attachTo: document.body }))
    pointer('pointerover', document.querySelector('[data-group-header] td')!)
    pointer('pointerdown', button('Ana'))
    vi.advanceTimersByTime(1000)
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('reports a row when keyboard focus rests in it, and cancels on blur', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch, delay: 100 })
    button('Ana').focus()
    vi.advanceTimersByTime(50)
    button('Ana').blur()
    vi.advanceTimersByTime(500)
    expect(onPrefetch).not.toHaveBeenCalled()

    button('Bruno').focus()
    vi.advanceTimersByTime(100)
    expect(onPrefetch.mock.calls).toEqual([[request('b', 'focus')]])
  })

  it('reports each data item once, keyed by its index when it has no id', () => {
    const onPrefetch = vi.fn()
    const data = rows.map(({ id: _id, ...row }) => row)
    setup({ onPrefetch, data })
    for (let i = 0; i < 3; i++) {
      pointer('pointerover', cell('Open'))
      vi.advanceTimersByTime(200)
      pointer('pointerout', cell('Open'), { relatedTarget: document.body })
    }
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch.mock.calls).toEqual([[{ item: data[0], rowKey: '0', trigger: 'hover' }]])
  })

  it('keeps each item reported once when the scope changes and comes back', async () => {
    const onPrefetch = vi.fn()
    const fixture = setup({ onPrefetch })
    pointer('pointerdown', cell('Open'))
    await fixture.update({ scope: 'cell' })
    await fixture.update({ scope: 'row' })
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch).toHaveBeenCalledTimes(1)
  })

  it('reports a row again when the app replaces its data item', async () => {
    const onPrefetch = vi.fn()
    const fixture = setup({ onPrefetch })
    pointer('pointerdown', cell('Open'))
    const updated = rows.map(row => ({ ...row, status: `${row.status} now` }))
    await fixture.update({ data: updated })
    pointer('pointerdown', cell('Open now'))
    expect(onPrefetch).toHaveBeenCalledTimes(2)
    expect(onPrefetch).toHaveBeenLastCalledWith({ item: updated[0], rowKey: 'a', trigger: 'press' })
  })

  it('reports a row again after its prefetch rejects or throws', async () => {
    const onPrefetch = vi.fn<(request: TablePrefetchRequest<Row>) => unknown>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockImplementationOnce(() => {
        throw new Error('no cache')
      })
      .mockResolvedValue(undefined)
    setup({ onPrefetch })
    pointer('pointerdown', cell('Open'))
    await Promise.resolve()
    pointer('pointerdown', cell('Open'))
    pointer('pointerdown', cell('Open'))
    await Promise.resolve()
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch).toHaveBeenCalledTimes(3)
  })

  it('keeps activation working when the prefetch throws', () => {
    const onPrefetch = vi.fn(() => {
      throw new Error('cache down')
    })
    setup({ onPrefetch })
    pointer('pointerdown', button('Ana'))
    button('Ana').click()
    expect(onPrefetch).toHaveBeenCalledTimes(1)
    expect(onOpen).toHaveBeenCalledWith('a')
  })

  it('skips a press or a rest that an inner handler prevents, but still cancels when the person leaves', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch, delay: 100 })
    const prevent = (event: Event) => event.preventDefault()
    const open = cell('Open')
    open.addEventListener('pointerdown', prevent)
    pointer('pointerdown', open)
    expect(onPrefetch).not.toHaveBeenCalled()

    open.addEventListener('pointerout', prevent)
    pointer('pointerover', open)
    vi.advanceTimersByTime(50)
    pointer('pointerout', open, { relatedTarget: document.body })
    vi.advanceTimersByTime(500)
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('reports each cell with its column key when the scope is cell, and nothing for the row element itself', () => {
    const onPrefetch = vi.fn()
    setup({ onPrefetch, scope: 'cell' })
    pointer('pointerdown', cell('Open').closest('tr')!)
    pointer('pointerdown', button('Ana'))
    pointer('pointerdown', cell('Open'))
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch.mock.calls).toEqual([
      [request('a', 'press', 'name')],
      [request('a', 'press', 'status')],
    ])
  })

  it('drops a pending hover when a press reports the same row', async () => {
    const onPrefetch = vi.fn<(request: TablePrefetchRequest<Row>) => unknown>().mockRejectedValue(new Error('offline'))
    setup({ onPrefetch })
    pointer('pointerover', cell('Open'))
    pointer('pointerdown', cell('Open'))
    await Promise.resolve()
    vi.advanceTimersByTime(1000)
    expect(onPrefetch.mock.calls).toEqual([[request('a', 'press')]])
  })

  it('reports only a press when the person asks for reduced data', () => {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query === '(prefers-reduced-data: reduce)',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })))
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    pointer('pointerover', cell('Open'))
    button('Bruno').focus()
    vi.advanceTimersByTime(1000)
    expect(onPrefetch).not.toHaveBeenCalled()
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch).toHaveBeenCalledWith(request('a', 'press'))
  })

  it('reports only a press when the browser asks to save data', () => {
    vi.stubGlobal('navigator', { ...navigator, connection: { saveData: true } })
    const onPrefetch = vi.fn()
    setup({ onPrefetch })
    pointer('pointerover', cell('Open'))
    vi.advanceTimersByTime(1000)
    expect(onPrefetch).not.toHaveBeenCalled()
    pointer('pointerdown', cell('Open'))
    expect(onPrefetch).toHaveBeenCalledTimes(1)
  })

  it('ignores the header and stops a pending report on unmount', () => {
    const onPrefetch = vi.fn()
    const { wrapper } = setup({ onPrefetch })
    const header = [...document.querySelectorAll('th')].find(th => th.textContent?.includes('Status'))!
    pointer('pointerdown', header)
    pointer('pointerover', cell('Open'))
    const clear = vi.spyOn(globalThis, 'clearTimeout')
    wrapper.unmount()
    mounted.splice(0)
    expect(clear).toHaveBeenCalled()
    vi.advanceTimersByTime(1000)
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('clears a pending report when it is disabled, and reports nothing while disabled', async () => {
    const onPrefetch = vi.fn()
    const fixture = setup({ onPrefetch })
    pointer('pointerover', cell('Open'))
    vi.advanceTimersByTime(100)
    await fixture.update({ isEnabled: false })
    pointer('pointerover', cell('Closed'))
    vi.advanceTimersByTime(1000)
    pointer('pointerdown', cell('Closed'))
    await fixture.update({ isEnabled: true })
    vi.advanceTimersByTime(1000)
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('keeps a pending wait while its row renders again with a new ref', async () => {
    const onPrefetch = vi.fn()
    const churn = (): TablePlugin<Row> => ({ rowModel: 'flat', rowPatch: () => ({ ref: () => {} }) })
    const fixture = setup({ onPrefetch, extraPlugins: { churn: churn() } })
    pointer('pointerover', cell('Open'))
    vi.advanceTimersByTime(50)
    await fixture.update({ extraPlugins: { churn: churn() } })
    await Promise.resolve()
    await fixture.update({ extraPlugins: { churn: churn() } })
    await Promise.resolve()
    vi.advanceTimersByTime(1000)
    expect(onPrefetch.mock.calls).toEqual([[request('a', 'hover')]])
  })

  it('drops a pending wait when its row leaves the table or the scope changes', async () => {
    const onPrefetch = vi.fn()
    const fixture = setup({ onPrefetch })
    pointer('pointerover', cell('Closed'))
    await fixture.update({ data: [rows[0]!] })
    await Promise.resolve()
    vi.advanceTimersByTime(1000)
    pointer('pointerover', cell('Open'))
    await fixture.update({ scope: 'cell' })
    vi.advanceTimersByTime(1000)
    expect(onPrefetch).not.toHaveBeenCalled()
  })

  it('adds no handler or attribute to a row, and nothing at all while disabled', () => {
    const enabled = useTablePrefetch<Row>({ onPrefetch: () => {} })
    const context = { key: 'a', kind: 'product' as const }
    const patch = enabled.rowPatch?.(rows[0]!, 0, 2, context)
    expect(Object.keys(patch ?? {})).toEqual(['ref'])
    expect(enabled.cellPatch).toBeUndefined()
    const disabled = useTablePrefetch<Row>({ onPrefetch: () => {}, isEnabled: false })
    expect(disabled.rowPatch?.(rows[0]!, 0, 2, context)).toBeNull()
  })
})
