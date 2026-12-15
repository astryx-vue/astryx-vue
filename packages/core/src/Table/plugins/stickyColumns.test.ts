import type { TableColumn } from '../types.js'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pixel } from '../columnUtils.js'
import Table from '../Table.vue'
import TableBody from '../TableBody.vue'
import TableCell from '../TableCell.vue'
import TableRow from '../TableRow.vue'
import { useTableStickyColumns } from './stickyColumns.js'

interface Row extends Record<string, unknown> {
  id: string
  name: string
  status: string
}

const rows: Row[] = [{ id: '1', name: 'Ada', status: 'Active' }]
const columns: TableColumn<Row>[] = [
  { key: 'name', header: 'Name', width: pixel(200) },
  { key: 'status', header: 'Status', width: pixel(200) },
]

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = []
  readonly targets: Element[] = []
  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this)
  }

  observe(target: Element): void {
    this.targets.push(target)
  }

  unobserve(): void {}
  disconnect(): void {}
  notify(): void {
    this.callback([], this as unknown as ResizeObserver)
  }
}

/** 滚动容器的布局读数：读一次记一次，数值由测试设定。 */
function fakeLayout(): { reads: () => number, set: (scrollWidth: number, clientWidth: number) => void } {
  let reads = 0
  let size = { scrollWidth: 0, clientWidth: 0 }
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => {
    reads += 1
    return size.scrollWidth
  })
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => size.clientWidth)
  return {
    reads: () => reads,
    set(scrollWidth, clientWidth) {
      size = { scrollWidth, clientWidth }
    },
  }
}

describe('useTableStickyColumns scroll container', () => {
  beforeEach(() => {
    FakeResizeObserver.instances = []
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('reads no layout while it attaches, and measures the edge shadows when the observer reports', () => {
    const layout = fakeLayout()
    const wrapper = mount({
      components: { Table },
      setup() {
        const sticky = useTableStickyColumns<Row>({ startKeys: ['name'], endKeys: ['status'] })
        return { rows, columns, sticky }
      },
      template: '<Table :data="rows" :columns="columns" id-key="id" :plugins="{ sticky }" />',
    })
    const scroll = wrapper.get<HTMLElement>('.astryx-table-scroll').element
    expect(layout.reads()).toBe(0)
    expect(scroll.style.getPropertyValue('--table-sticky-shadow-end')).toBe('')

    const observer = FakeResizeObserver.instances.find(instance => instance.targets.includes(scroll))
    expect(observer?.targets).toContain(wrapper.get('table').element)
    layout.set(600, 300)
    observer?.notify()
    expect(layout.reads()).toBe(1)
    expect(scroll.style.getPropertyValue('--table-sticky-shadow-start')).toBe('0')
    expect(scroll.style.getPropertyValue('--table-sticky-shadow-end')).toBe('1')

    // 量出来的值没变就不再写，滚动容器里子元素的样式不用重算。
    const write = vi.spyOn(scroll.style, 'setProperty')
    observer?.notify()
    expect(write).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('keeps a children-mode table\'s edge fade as with no plugin', () => {
    const wrapper = mount({
      components: { Table, TableBody, TableRow, TableCell },
      setup() {
        const sticky = useTableStickyColumns<Row>({ startKeys: ['name'], endKeys: ['status'] })
        return { sticky }
      },
      template: `
        <Table :plugins="{ sticky }">
          <TableBody>
            <TableRow><TableCell>Ada</TableCell><TableCell>Active</TableCell></TableRow>
          </TableBody>
        </Table>`,
    })
    const scroll = wrapper.get<HTMLElement>('.astryx-table-scroll').element
    expect(scroll.style.getPropertyValue('--_table-fade-start')).toBe('')
    expect(scroll.style.getPropertyValue('--_table-fade-end')).toBe('')
    expect(scroll.style.getPropertyValue('--table-sticky-shadow-start')).toBe('')
    wrapper.unmount()
  })
})
