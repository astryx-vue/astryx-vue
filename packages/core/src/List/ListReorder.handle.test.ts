import type { ReorderHandleOptions } from '../reorderable/createReorderable.js'
import type { ListEdge, ListMarkerStyle } from './types.js'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { resetLiveRegionsForTest } from '../composables/internal/announce.js'
import { adaptReorderable } from '../reorderable/adaptReorderable.js'
import { createReorderable } from '../reorderable/createReorderable.js'
import { defineTheme } from '../Theme/defineTheme.js'
import Theme from '../Theme/Theme.vue'
import List from './List.vue'
import ListItem from './ListItem.vue'
import { MOUSE_DRAG_SLOP } from './reorder/reorderDom.js'
import { reorderHandleGrowth } from './reorder/reorderHandleHitArea.js'
import { touchMotion } from './reorder/reorderTouch.js'

const mounted: Array<{ unmount: () => void }> = []

interface Layout {
  handle?: ReorderHandleOptions
  edge?: ListEdge
  listStyle?: ListMarkerStyle
  fixed?: readonly string[]
  withEnd?: readonly string[]
}

function mountRows(initial: readonly string[], layout: Layout = {}) {
  const { handle, edge, listStyle, fixed = [], withEnd = [] } = layout
  const items = ref([...initial])
  const reorderable = createReorderable<string>({
    onReorder: (move) => {
      const next = items.value.filter(item => item !== move.key)
      next.splice(move.to, 0, move.key)
      items.value = next
    },
    isReorderable: key => !fixed.includes(key),
    handle,
  })
  const Rows = defineComponent({
    setup: () => () => h(List, { reorderable, edge, listStyle }, () => items.value.map(item =>
      h(ListItem, { key: item, itemKey: item, label: item }, {
        startContent: () => h('span', { class: 'lead' }),
        ...(withEnd.includes(item) ? { endContent: () => h('span', { class: 'badge' }, '3') } : {}),
      }),
    )),
  })
  const wrapper = mount(Rows, { attachTo: document.body })
  mounted.push(wrapper)
  return { wrapper, items }
}

function listElement(): HTMLElement {
  return document.querySelector<HTMLElement>('ul.astryx-list, ol.astryx-list')!
}

function row(label: string): HTMLElement {
  return Array.from(listElement().querySelectorAll<HTMLElement>(':scope > li'))
    .find(element => element.querySelector('.astryx-item__label')?.textContent === label)!
}

function handleIn(element: Element): HTMLButtonElement | null {
  return element.querySelector<HTMLButtonElement>('.astryx-list-reorder-handle')
}

async function settle(): Promise<void> {
  await flushPromises()
  await nextTick()
  for (let frame = 0; frame < 2; frame += 1)
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
  await new Promise<void>(resolve => setTimeout(resolve, 0))
  await flushPromises()
}

afterEach(() => {
  while (mounted.length > 0)
    mounted.pop()!.unmount()
  resetLiveRegionsForTest()
  document.body.innerHTML = ''
  document.body.removeAttribute('data-astryx-reduced-motion')
  vi.restoreAllMocks()
})

describe('the reorder handle is its grip alone', () => {
  it('draws the list-reorder-handle slot\'s icon, hidden from assistive technology, and keeps its name', async () => {
    mountRows(['A'])
    await settle()
    const handle = handleIn(row('A'))!
    const icon = handle.querySelector('.astryx-icon')
    expect(icon).not.toBeNull()
    expect(icon!.getAttribute('aria-hidden')).toBe('true')
    expect(handle.getAttribute('aria-label')).toBe('Reorder')
  })

  it('draws the shared drag glyph when the theme maps nothing for its slot', async () => {
    mountRows(['A'])
    await settle()
    const grip = handleIn(row('A'))!
    expect(grip.querySelector('.astryx-icon .astryx-icon--drag')).not.toBeNull()
    expect(grip.querySelector('.astryx-icon--menu')).toBeNull()
  })

  it('takes the theme\'s componentIcons for its slot: null hides the grip, the handle stays', async () => {
    const reorderable = createReorderable<string>({ onReorder: () => {} })
    mounted.push(mount(Theme, {
      props: { theme: defineTheme({ name: 'grip-hidden', componentIcons: { 'list-reorder-handle': null } }) },
      slots: { default: () => h(List, { reorderable }, () => [h(ListItem, { itemKey: 'a', label: 'A' })]) },
      attachTo: document.body,
    }))
    await settle()
    const handle = document.querySelector('.astryx-list-reorder-handle')!
    expect(handle).not.toBeNull()
    expect(handle.querySelector('.astryx-icon')).toBeNull()
  })

  it('sizes its box at 1rem with a target of at least 24 px, and rings the target\'s edge', () => {
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/list-reorder.css'), 'utf8')
    expect(css).toContain('--_reorder-grip: 1rem;')
    expect(css).toContain('--_reorder-target-reach: max(4px, (24px - 1rem) / 2);')
    expect(css).toMatch(/\.astryx-list-reorder-handle::before \{[^}]*inset: calc\(-1 \* var\(--_reorder-target-reach\)\);/)
    expect(css).toContain('outline-offset: calc(var(--_reorder-target-reach) - var(--astryx-focus-outline-width, 2px));')
    expect(css).toMatch(/\[aria-pressed='true'\]::before \{[^}]*background-color: var\(--astryx-color-overlay-pressed/)
  })
})

describe('a reorder handle\'s finger target', () => {
  function handleAt(listTop: number, listBottom: number): HTMLElement {
    const list = document.createElement('ul')
    const item = document.createElement('li')
    const handle = document.createElement('button')
    item.append(handle)
    list.append(item)
    document.body.append(list)
    list.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: listTop, width: 300, height: listBottom - listTop })
    return handle
  }

  it('grows toward 44 px, centred on the grip, but stops at its list\'s top and bottom', () => {
    const first = handleAt(0, 200)
    expect(reorderHandleGrowth({ left: 270, top: 4, right: 286, bottom: 20 }, first)).toEqual({ top: 4, right: 14, bottom: 14, left: 14 })
    const last = handleAt(0, 200)
    expect(reorderHandleGrowth({ left: 270, top: 182, right: 286, bottom: 198 }, last)).toEqual({ top: 14, right: 14, bottom: 2, left: 14 })
    const middle = handleAt(0, 200)
    expect(reorderHandleGrowth({ left: 270, top: 90, right: 286, bottom: 106 }, middle)).toEqual({ top: 14, right: 14, bottom: 14, left: 14 })
  })
})

describe('createReorderable\'s handle option', () => {
  it('ends each row and always shows its handle without it', async () => {
    mountRows(['A', 'B'], { withEnd: ['B'] })
    await settle()
    const list = listElement()
    expect(list.getAttribute('data-reorder-handle')).toBe('end')
    expect(list.getAttribute('data-reorder-shown')).toBe('always')
    expect(list.hasAttribute('data-reorder-gutter')).toBe(false)
    const a = handleIn(row('A'))!
    expect(a.getAttribute('data-placement')).toBe('end')
    expect(a.getAttribute('data-reveal')).toBe('always')
    expect(a.hasAttribute('data-hangs')).toBe(false)
    expect(row('A').lastElementChild).toBe(a)
    const b = handleIn(row('B'))!
    expect(b.closest('.astryx-item__end')).not.toBeNull()
    expect(b.getAttribute('data-in-end-slot')).toBe('true')
  })

  it('starts each row with placement start: the handle is the row\'s first child, before its start slot', async () => {
    mountRows(['A', 'B', 'C'], { handle: { placement: 'start' }, fixed: ['C'], withEnd: ['B'] })
    await settle()
    expect(listElement().getAttribute('data-reorder-handle')).toBe('start')
    for (const label of ['A', 'B']) {
      const handle = handleIn(row(label))!
      expect(row(label).firstElementChild).toBe(handle)
      expect(handle.nextElementSibling?.classList.contains('astryx-item__start')).toBe(true)
      expect(handle.getAttribute('data-placement')).toBe('start')
      expect(handle.hasAttribute('data-row-align')).toBe(true)
    }
    expect(handleIn(row('B'))!.closest('.astryx-item__end')).toBeNull()
    // A row that stays put keeps its neighbours' room at the start.
    expect(handleIn(row('C'))).toBeNull()
    expect(row('C').getAttribute('data-reorder-room')).toBe('start')
    expect(row('A').hasAttribute('data-reorder-room')).toBe(false)
  })

  it('reveals an adaptive handle with its row, hanging outside the row\'s content, and the list keeps the room', async () => {
    mountRows(['A', 'B'], { handle: { revealBehavior: 'adaptive' }, withEnd: ['B'] })
    await settle()
    const list = listElement()
    expect(list.getAttribute('data-reorder-shown')).toBe('coarse')
    expect(list.getAttribute('data-reorder-gutter')).toBe('padded')
    expect(row('A').classList.contains('astryx-reveal')).toBe(true)
    const a = handleIn(row('A'))!
    expect(a.getAttribute('data-reveal')).toBe('adaptive')
    expect(a.hasAttribute('data-hangs')).toBe(true)
    expect(a.classList.contains('astryx-reveal__content--preserve')).toBe(true)
    // Outside the end slot, so it dims itself and never takes the slot's place.
    const b = handleIn(row('B'))!
    expect(b.closest('.astryx-item__end')).toBeNull()
    expect(row('B').lastElementChild).toBe(b)
  })

  it('keeps an adaptive handle in its row where the row reaches its container\'s padding, or after a marker at the start', async () => {
    mountRows(['A'], { handle: { revealBehavior: 'adaptive' }, edge: 'outset' })
    await settle()
    expect(listElement().getAttribute('data-reorder-shown')).toBe('always')
    expect(listElement().hasAttribute('data-reorder-gutter')).toBe(false)
    expect(handleIn(row('A'))!.hasAttribute('data-hangs')).toBe(false)
    mounted.pop()!.unmount()

    mountRows(['A', 'B'], { handle: { placement: 'start', revealBehavior: 'adaptive' }, listStyle: 'disc', fixed: ['B'] })
    await settle()
    expect(listElement().hasAttribute('data-reorder-gutter')).toBe(false)
    const a = handleIn(row('A'))!
    expect(a.hasAttribute('data-hangs')).toBe(false)
    expect(a.previousElementSibling?.classList.contains('astryx-list-marker')).toBe(true)
    expect(row('B').getAttribute('data-reorder-room')).toBe('marker')
  })

  it('takes the room from the flush and spacious rows\' own inset, and a gutter at the start with placement start', async () => {
    mountRows(['A'], { handle: { placement: 'start', revealBehavior: 'adaptive' }, edge: 'flush' })
    await settle()
    expect(listElement().getAttribute('data-reorder-gutter')).toBe('flush')
    const css = readFileSync(resolve(process.cwd(), 'packages/core/styles/list-reorder.css'), 'utf8')
    expect(css).toMatch(/\.astryx-list\[data-reorder-handle='start'\]\[data-reorder-gutter\] \{\s*margin-inline-start: calc\(-1 \* min\(var\(--_reorder-room\), var\(--container-padding-inline-start, 0px\)\)\);\s*padding-inline-start: var\(--_reorder-room\);/)
  })

  it('places an adapted list\'s handles as the owner\'s list does', () => {
    const owner = createReorderable<string>({ onReorder: () => {}, handle: { placement: 'start' } })
    const adapted = adaptReorderable(owner, { onReorder: () => {} })
    const internals = (value: object) => (value as { options: { handle?: ReorderHandleOptions } }).options
    expect(internals(adapted).handle).toEqual({ placement: 'start' })
    const own = adaptReorderable(owner, { onReorder: () => {}, handle: { placement: 'end', revealBehavior: 'adaptive' } })
    expect(internals(own).handle).toEqual({ placement: 'end', revealBehavior: 'adaptive' })
  })
})

const MOUSE = { pointerType: 'mouse', pointerId: 1, button: 0, clientX: 280, bubbles: true, cancelable: true }

function pointer(target: Element, type: string, clientY: number): void {
  target.dispatchEvent(new PointerEvent(type, { ...MOUSE, clientY }))
}

/** jsdom lays nothing out: 44 px rows from 300 px down the viewport. */
function layOut(list: HTMLElement): void {
  const place = (element: Element): number => Array.from(list.children).indexOf(element)
  for (const element of Array.from(list.children)) {
    Object.defineProperty(element, 'offsetParent', { configurable: true, get: () => list })
    Object.defineProperty(element, 'offsetTop', { configurable: true, get: () => place(element) * 44 })
    Object.defineProperty(element, 'offsetHeight', { configurable: true, value: 44 })
    element.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 300 + place(element) * 44, width: 300, height: 44 })
  }
}

describe('a mouse drop', () => {
  /** Drags A two rows down with a mouse and lets go; returns A's row and its travelling marks. */
  async function dropFirstRow(): Promise<{ row: HTMLElement, marks: Array<string | null> }> {
    mountRows(['A', 'B', 'C'])
    await settle()
    const list = listElement()
    layOut(list)
    const a = row('A')
    const marks: Array<string | null> = []
    const observer = new MutationObserver((records) => {
      for (const record of records)
        marks.push(a.getAttribute('data-astryx-travelling') == null ? null : record.oldValue ?? 'added')
    })
    observer.observe(a, { attributes: true, attributeFilter: ['data-astryx-travelling'], attributeOldValue: true })
    const handle = handleIn(a)!
    pointer(handle, 'pointerdown', 322)
    pointer(handle, 'pointermove', 322 + MOUSE_DRAG_SLOP)
    pointer(handle, 'pointermove', 322 + 70)
    pointer(handle, 'pointerup', 322 + 70)
    await settle()
    observer.disconnect()
    return { row: a, marks }
  }

  it('glides the dropped row from where it was let go, as a finger\'s drop does', async () => {
    const glide = vi.spyOn(touchMotion, 'glide')
    const { row: a } = await dropFirstRow()
    expect(glide).toHaveBeenCalledTimes(1)
    expect(glide.mock.calls[0]![0]).toBe(a)
  })

  it('rides above the rows it passes until its glide rests, then drops the mark and its backdrop', async () => {
    const glide = vi.spyOn(touchMotion, 'glide').mockImplementation((element) => {
      expect(element.hasAttribute('data-astryx-travelling')).toBe(true)
      expect(element.style.getPropertyValue('--_travelling-backdrop')).not.toBe('')
    })
    const { row: a } = await dropFirstRow()
    expect(glide).toHaveBeenCalledTimes(1)
    expect(a.hasAttribute('data-astryx-travelling')).toBe(false)
    expect(a.style.getPropertyValue('--_travelling-backdrop')).toBe('')
  })

  it('does not travel under Reduce Motion', async () => {
    document.body.setAttribute('data-astryx-reduced-motion', '')
    const { marks } = await dropFirstRow()
    expect(marks.filter(mark => mark != null)).toEqual([])
  })
})
