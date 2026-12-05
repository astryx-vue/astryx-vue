/**
 * @file tableInfinityTestKit.ts
 * @input useTableInfinityVirtualization 的选项
 * @output 测试用的挂载件：一张 TableInfinity 表格和一个跳到指定格子的按钮，以及逐帧推进的工具
 * @position 只给 TableInfinity 的测试用，不从包入口导出
 */
import type { TableColumn } from '@astryx-vue/core'
import type { VueWrapper } from '@vue/test-utils'
import type { Component, PropType } from 'vue'
import type { TableInfinityMeasuredRows } from '../useTableInfinityMeasuredRows'
import type { TableInfinityOptions } from '../useTableInfinityVirtualization'
import { pixel, Table } from '@astryx-vue/core'
import { mount } from '@vue/test-utils'
import { vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { useTableInfinityMeasuredRows } from '../useTableInfinityMeasuredRows'
import { useTableInfinityVirtualization } from '../useTableInfinityVirtualization'

/** Table 是泛型组件，h() 推不出它的属性类型。 */
const TableView = Table as unknown as Component

export interface Row extends Record<string, unknown> {
  id: number
}

export const getRow = (index: number): Row => ({ id: index })
export function getColumn(index: number): TableColumn<Row> {
  return {
    key: String(index),
    width: pixel(112),
    header: `Column ${index + 1}`,
    renderCell: row => `R${row.id + 1} C${index + 1}`,
  }
}

export type FixtureOptions = Partial<TableInfinityOptions<Row>> & {
  measuredColumnIndex?: number
  hasRowKeys?: boolean
  jump?: [number, number]
  onMeasuredRows?: (value: TableInfinityMeasuredRows) => void
}

export const Fixture = defineComponent({
  name: 'TableInfinityFixture',
  props: {
    options: { type: Object as PropType<FixtureOptions>, default: () => ({}) },
  },
  setup(props) {
    const measuredRows = useTableInfinityMeasuredRows(() => ({ columnIndex: props.options.measuredColumnIndex ?? 0 }))
    const infinity = useTableInfinityVirtualization<Row>(() => {
      const { measuredColumnIndex, hasRowKeys: _hasRowKeys, jump: _jump, onMeasuredRows: _onMeasuredRows, ...rest } = props.options
      return {
        rowCount: 1_000_000_000,
        columnCount: 1_000_000,
        rowHeight: 32,
        columnWidth: 112,
        viewportHeight: 320,
        viewportWidth: 448,
        headerHeight: 36,
        viewportLabel: 'Table viewport',
        rowScrollbarLabel: 'Scroll rows',
        columnScrollbarLabel: 'Scroll columns',
        getRow,
        getColumn,
        measuredRows: measuredColumnIndex == null ? undefined : measuredRows.value,
        ...rest,
      }
    })
    return () => {
      props.options.onMeasuredRows?.(measuredRows.value)
      return [
        h('button', {
          type: 'button',
          onClick: () => infinity.scrollToCell(...(props.options.jump ?? [500_000_000, 500_000])),
        }, 'Jump'),
        h(TableView, {
          ...infinity.tableProps.value,
          ...(props.options.hasRowKeys === false ? { idKey: 'missing' } : { idKey: 'id' }),
          label: 'Archive',
        }),
      ]
    }
  },
})

export function mountFixture(options: FixtureOptions = {}, host?: Record<string, unknown>): VueWrapper {
  const Host = defineComponent({
    props: { options: { type: Object as PropType<FixtureOptions>, default: () => ({}) }, host: { type: Object, default: undefined } },
    setup(hostProps) {
      return () => hostProps.host == null
        ? h(Fixture, { options: hostProps.options })
        : h('div', hostProps.host, [h(Fixture, { options: hostProps.options })])
    },
  })
  return mount(Host, { props: { options, host }, attachTo: document.body })
}

export const table = (): HTMLTableElement => document.querySelector('table[aria-label="Archive"]')!
export const body = (): HTMLTableSectionElement => table().tBodies[0]!
export const viewport = (): HTMLElement => document.querySelector('[role="group"][aria-label="Table viewport"]')!
export const scrollbar = (name: string): HTMLElement | null => document.querySelector(`[role="scrollbar"][aria-label="${name}"]`)

/** 推进到下一帧，再等渲染和渲染后的平移。 */
export async function frame(): Promise<void> {
  vi.advanceTimersToNextFrame()
  await settle()
}

export async function settle(): Promise<void> {
  for (let round = 0; round < 3; round++)
    await nextTick()
}

/** 一行的高度：量行高直接写的 block-size，否则是渲染出来的高度。 */
export function heightOf(row: HTMLTableRowElement): string {
  return row.style.blockSize || row.style.getPropertyValue('--astryx-table-infinity-row-height')
}

export function wheel(target: Element, init: WheelEventInit): boolean {
  const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init })
  // happy-dom 的 WheelEvent 不带修饰键。
  for (const modifier of ['ctrlKey', 'shiftKey'] as const)
    Object.defineProperty(event, modifier, { value: init[modifier] === true })
  return target.dispatchEvent(event)
}

export function key(target: Element, name: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
}

/** 有这段文字的格子；被量那一列的隐藏副本不算。 */
export function cellText(text: string): HTMLTableCellElement | null {
  return [...table().querySelectorAll<HTMLTableCellElement>('td:not([aria-hidden])')].find(cell => cell.textContent === text) ?? null
}
