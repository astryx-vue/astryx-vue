import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { resetLiveRegionsForTest } from '../composables/internal/announce.js'
import { pointerQuery } from '../gestures/__tests__/pointerQuery'
import { createReorderable } from '../reorderable/createReorderable.js'
import List from './List.vue'
import ListItem from './ListItem.vue'
import { MOUSE_DRAG_SLOP } from './reorder/reorderDom.js'
import { touchMotion } from './reorder/reorderTouch.js'

const mounted: Array<{ unmount: () => void }> = []

function mountRows(initial: readonly string[]): void {
  const items = ref([...initial])
  const reorderable = createReorderable<string>({
    onReorder: (move) => {
      const next = items.value.filter(item => item !== move.key)
      next.splice(move.to, 0, move.key)
      items.value = next
    },
  })
  const Rows = defineComponent({
    setup: () => () => h(List, { reorderable }, () => items.value.map(item =>
      h(ListItem, { key: item, itemKey: item, label: item }),
    )),
  })
  mounted.push(mount(Rows, { attachTo: document.body }))
}

function listElement(): HTMLElement {
  return document.querySelector<HTMLElement>('ul.astryx-list')!
}

function labels(): string[] {
  return Array.from(listElement().querySelectorAll(':scope > li:not([data-astryx-reorder-preview])'))
    .map(row => row.querySelector('.astryx-item__label')?.textContent ?? '')
}

function firstHandle(): HTMLButtonElement {
  return document.querySelector<HTMLButtonElement>('.astryx-list-reorder-handle')!
}

/** jsdom lays nothing out: 44 px rows from 300 px down the viewport. */
function layOut(list: HTMLElement): void {
  const place = (row: Element): number => Array.from(list.children).indexOf(row)
  for (const row of Array.from(list.children)) {
    Object.defineProperty(row, 'offsetParent', { configurable: true, get: () => list })
    Object.defineProperty(row, 'offsetTop', { configurable: true, get: () => place(row) * 44 })
    Object.defineProperty(row, 'offsetHeight', { configurable: true, value: 44 })
    row.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 300 + place(row) * 44, width: 300, height: 44 })
  }
}

const MOUSE = { pointerType: 'mouse', pointerId: 1, button: 0, clientX: 280, bubbles: true, cancelable: true }

function pointer(target: Element, type: string, clientY: number): void {
  target.dispatchEvent(new PointerEvent(type, { ...MOUSE, clientY }))
}

async function settle(): Promise<void> {
  await flushPromises()
  await nextTick()
  await flushPromises()
}

/** Drags the first row two rows down and lets go, stamped at `releasedAt`, handled at `handledAt`. */
async function dropAfter(releasedAt: number, handledAt: number, clock: { now: number }): Promise<void> {
  mountRows(['A', 'B', 'C', 'D'])
  await settle()
  const list = listElement()
  layOut(list)
  const handle = firstHandle()
  pointer(handle, 'pointerdown', 322)
  pointer(handle, 'pointermove', 322 + MOUSE_DRAG_SLOP)
  pointer(handle, 'pointermove', 322 + 70)
  const up = new PointerEvent('pointerup', { ...MOUSE, clientY: 322 + 70 })
  Object.defineProperty(up, 'timeStamp', { value: releasedAt })
  clock.now = handledAt
  handle.dispatchEvent(up)
  await settle()
}

describe('list reorder under Reduce Motion: a drop is timed from the release', () => {
  let restorePointer: () => void = () => {}
  const clock = { now: 1000 }

  beforeEach(() => {
    // A coarse primary pointer: the rows glide (touch presentation).
    restorePointer = pointerQuery(true).restore
    clock.now = 1000
    vi.spyOn(performance, 'now').mockImplementation(() => clock.now)
    document.body.setAttribute('data-astryx-reduced-motion', '')
  })

  afterEach(() => {
    while (mounted.length > 0)
      mounted.pop()!.unmount()
    resetLiveRegionsForTest()
    document.body.removeAttribute('data-astryx-reduced-motion')
    document.body.innerHTML = ''
    vi.restoreAllMocks()
    restorePointer()
  })

  it('starts the rows\' cross-fade at the release, so it ends within its 200 ms of the lift', async () => {
    const glide = vi.spyOn(touchMotion, 'glide')
    const follow = vi.spyOn(touchMotion, 'follow')
    await dropAfter(1000, 1040, clock)
    expect(labels()).toEqual(['B', 'C', 'A', 'D'])
    const starts = [...glide.mock.calls, ...follow.mock.calls].map(call => call[3])
    expect(starts.length).toBeGreaterThan(0)
    for (const start of starts)
      expect(start).toBe(1000)
  })

  it('lands the rows at once when the commit comes later than half the fade', async () => {
    const glide = vi.spyOn(touchMotion, 'glide')
    const follow = vi.spyOn(touchMotion, 'follow')
    await dropAfter(1000, 1150, clock)
    expect(labels()).toEqual(['B', 'C', 'A', 'D'])
    expect(glide).not.toHaveBeenCalled()
    expect(follow).not.toHaveBeenCalled()
  })
})
