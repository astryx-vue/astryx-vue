import type { TableColumn } from './types.js'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { pixel, proportional } from './columnUtils.js'
import { useTableColumnResize } from './plugins/columnResize.js'
import Table from './Table.vue'

// 取消拖动后，每个表头格子回到拖动前的尺寸；拖动期间 Vue 写进的值保留。
interface Item extends Record<string, unknown> {
  id: string
  name: string
  email: string
  notes: string
  role: string
  status: string
}

const data: Item[] = [{ id: '1', name: 'Alice', email: 'a@x', notes: 'n', role: 'r', status: 's' }]

const columns: TableColumn<Item>[] = [
  { key: 'name', header: 'Name', width: pixel(160) },
  { key: 'email', header: 'Email', width: proportional(1) },
  { key: 'notes', header: 'Notes', width: proportional(1) },
  { key: 'role', header: 'Role', width: pixel(140) },
  { key: 'status', header: 'Status', width: pixel(90), resizable: false },
]

const KEYS = ['name', 'email', 'notes', 'role', 'status']

let wrapper: ReturnType<typeof mount> | null = null

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
})

function mountTable(initialWidths?: Record<string, number>) {
  const columnWidths = ref(initialWidths)
  wrapper = mount({
    components: { Table },
    setup() {
      const resize = useTableColumnResize<Item>(() => ({
        columnWidths: columnWidths.value,
        onColumnResizeEnd: columnWidths.value === undefined
          ? undefined
          : (updates) => {
              columnWidths.value = { ...columnWidths.value, name: updates.name ?? 0 }
            },
      }))
      return { data, columns, resize }
    },
    template: '<Table :data="data" :columns="columns" id-key="id" :plugins="{ resize }" />',
  }, { attachTo: document.body })
  return columnWidths
}

function header(key: string): HTMLElement {
  return wrapper!.get(`thead th[data-column="${key}"]`).element as HTMLElement
}

function allSizes(): string[][] {
  return KEYS.map((key) => {
    const { width, minWidth, maxWidth } = header(key).style
    return [width, minWidth, maxWidth]
  })
}

function handleOf(key: string): HTMLElement {
  return header(key).querySelector('.astryx-table__resize') as HTMLElement
}

function pointer(type: string, init: { clientX?: number } = {}): PointerEvent {
  const event = new MouseEvent(type, { bubbles: true, button: 0, clientX: init.clientX ?? 0 }) as PointerEvent
  Object.defineProperty(event, 'pointerId', { value: 1 })
  return event
}

function startDrag(key: string): void {
  const handle = handleOf(key)
  handle.setPointerCapture = () => {}
  handle.hasPointerCapture = () => false
  handle.releasePointerCapture = () => {}
  handle.dispatchEvent(pointer('pointerdown', { clientX: 200 }))
  handle.dispatchEvent(pointer('pointermove', { clientX: 260 }))
}

function cancelDrag(key: string): void {
  handleOf(key).dispatchEvent(pointer('pointercancel'))
}

describe('a cancelled column drag', () => {
  it('keeps the declared sizes and floors Table wrote, and leaves a non-resizable column alone', () => {
    mountTable()
    const before = allSizes()
    expect(before[1]?.[1]).not.toBe('')

    startDrag('name')
    expect(allSizes()).not.toEqual(before)
    cancelDrag('name')

    expect(allSizes()).toEqual(before)
  })

  it('keeps the widths an earlier keyboard resize left', async () => {
    mountTable()
    handleOf('name').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await nextTick()
    const before = allSizes()

    startDrag('name')
    cancelDrag('name')

    expect(allSizes()).toEqual(before)
  })

  it('keeps a saved width and the declared sizes of columns the app does not save', async () => {
    mountTable({ name: 220 })
    await nextTick()
    const before = allSizes()
    expect(before[0]?.slice(0, 2)).toEqual(['220px', '220px'])

    startDrag('email')
    cancelDrag('email')

    expect(allSizes()).toEqual(before)
  })

  it('keeps a width Vue wrote during the drag', async () => {
    const widths = mountTable({ name: 220 })
    await nextTick()
    const before = allSizes()

    startDrag('name')
    widths.value = { name: 300 }
    await nextTick()
    cancelDrag('name')

    expect(allSizes()[0]).toEqual(['300px', '300px', before[0]?.[2]])
    expect(allSizes().slice(1)).toEqual(before.slice(1))
  })

  it('keeps a width Vue wrote during the drag at the pixels the drag held', async () => {
    const widths = mountTable({ name: 220 })
    await nextTick()

    startDrag('name')
    const held = header('name').style.width.replace(/^calc\((.*)\)$/, '$1')
    expect(held).toMatch(/px$/)
    widths.value = { name: Number.parseFloat(held) }
    await nextTick()
    cancelDrag('name')

    expect(allSizes()[0]?.slice(0, 2)).toEqual([held, held])
  })
})

describe('a released column drag', () => {
  it('leaves the drag pixels as plain pixel sizes', () => {
    mountTable()
    startDrag('name')
    handleOf('name').dispatchEvent(pointer('pointerup', { clientX: 260 }))

    for (const sizes of allSizes().slice(0, 4)) {
      for (const size of sizes)
        expect(size).toMatch(/^\d+(?:\.\d+)?px$/)
    }
  })
})
