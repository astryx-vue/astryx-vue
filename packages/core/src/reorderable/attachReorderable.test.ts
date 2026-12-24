import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetLiveRegionsForTest } from '../composables/internal/announceChannel.js'
import { createReorderable } from './createReorderable.js'

function buildList(labels: string[], options?: { selfHandle?: boolean }) {
  const container = document.createElement('ul')
  document.body.appendChild(container)
  const rows = labels.map((label, index) => {
    const li = document.createElement('li')
    li.dataset.key = `k${index}`
    if (options?.selfHandle) {
      li.setAttribute('aria-label', label)
      container.appendChild(li)
      return { key: `k${index}`, element: li, handle: li }
    }
    const text = document.createElement('span')
    text.textContent = label
    const handle = document.createElement('button')
    handle.type = 'button'
    handle.textContent = '::'
    li.append(text, handle)
    container.appendChild(li)
    return { key: `k${index}`, element: li, handle }
  })
  return { container, rows }
}

async function flushAnnounce(): Promise<void> {
  await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
}

function liveText(): string {
  return document.querySelector('[data-astryx-live-region="polite"]')?.textContent ?? ''
}

afterEach(() => {
  resetLiveRegionsForTest()
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('createReorderable.attach', () => {
  it('wires handles, reorders with Space/ArrowDown/Escape, and announces each move', async () => {
    const { container, rows } = buildList(['Alpha', 'Beta', 'Gamma'])
    const order = [...rows]
    const reorderable = createReorderable<string>({
      onReorder: ({ key, to }) => {
        const from = order.findIndex(item => item.key === key)
        const [moved] = order.splice(from, 1)
        order.splice(to, 0, moved)
        for (const entry of order)
          container.appendChild(entry.element)
      },
    })
    const { detach } = reorderable.attach(container, { items: () => order })

    const firstHandle = order[0].handle
    expect(firstHandle.getAttribute('aria-label')).toBe('Reorder Alpha')
    const hintId = firstHandle.getAttribute('aria-describedby')
    expect(hintId).toBeTruthy()
    expect(document.getElementById(hintId!)?.textContent).toContain('Press Space or Enter')

    firstHandle.focus()
    firstHandle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }))
    expect(firstHandle.getAttribute('data-astryx-reorder-mode')).toBe('true')

    firstHandle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    expect(order.map(item => item.key)).toEqual(['k1', 'k0', 'k2'])
    await flushAnnounce()
    expect(liveText()).toContain('Alpha, position 2 of 3, after Beta, before Gamma')
    expect(document.activeElement).toBe(firstHandle)

    firstHandle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(firstHandle.getAttribute('data-astryx-reorder-mode')).toBeNull()
    await flushAnnounce()
    expect(liveText()).toContain('Done, Alpha at position 2 of 3')

    detach()
    expect(firstHandle.getAttribute('aria-label')).toBeNull()
    expect(firstHandle.getAttribute('aria-describedby')).toBeNull()
    expect(document.getElementById(hintId!)).toBeNull()
  })

  it('announces reorderNotMoved when the app does not apply the move by the end of the task', async () => {
    vi.useFakeTimers()
    const { container, rows } = buildList(['First', 'Second'])
    const reorderable = createReorderable<string>({ onReorder: () => {} })
    const { detach } = reorderable.attach(container, { items: () => rows })

    const handle = rows[0].handle
    handle.focus()
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    await vi.advanceTimersByTimeAsync(32)

    expect(liveText()).toContain('Can\'t move First')
    detach()
  })

  it('announces reorderRefused when blocked by a fixed item and supports start(key)', async () => {
    const { container, rows } = buildList(['Pinned', 'Movable'])
    const reorderable = createReorderable<string>({
      onReorder: () => {},
      isReorderable: key => key !== 'k0',
    })
    const { detach } = reorderable.attach(container, { items: () => rows })

    expect(rows[0].handle.getAttribute('data-astryx-list-reorder')).toBeNull()
    expect(rows[1].handle.getAttribute('data-astryx-list-reorder')).toBe('')

    reorderable.start('k1')
    expect(document.activeElement).toBe(rows[1].handle)
    expect(rows[1].handle.getAttribute('data-astryx-reorder-mode')).toBe('true')

    rows[1].handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    await flushAnnounce()
    expect(liveText()).toContain('Can\'t move past Pinned')
    detach()
  })

  it('keeps a self-handle name stable across repeated syncs and restores attributes on detach', () => {
    const { container, rows } = buildList(['Card One', 'Card Two'], { selfHandle: true })
    const reorderable = createReorderable<string>({ onReorder: () => {} })
    const { detach } = reorderable.attach(container, { items: () => rows })

    const handle = rows[0].handle
    expect(handle.getAttribute('aria-label')).toBe('Reorder Card One')
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(handle.getAttribute('aria-label')).toBe('Reorder Card One')

    detach()
    expect(handle.getAttribute('aria-label')).toBe('Card One')
    expect(handle.getAttribute('role')).toBeNull()
    expect(handle.getAttribute('tabindex')).toBeNull()
  })

  it('skips disabled and typing handles', () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const itemA = document.createElement('div')
    const disabledHandle = document.createElement('button')
    disabledHandle.disabled = true
    itemA.appendChild(disabledHandle)

    const itemB = document.createElement('div')
    const inputHandle = document.createElement('input')
    inputHandle.type = 'text'
    itemB.appendChild(inputHandle)

    container.append(itemA, itemB)
    const reorderable = createReorderable<string>({ onReorder: () => {} })
    const { detach } = reorderable.attach(container, {
      items: () => [
        { key: 'a', element: itemA, handle: disabledHandle },
        { key: 'b', element: itemB, handle: inputHandle },
      ],
    })
    expect(disabledHandle.getAttribute('data-astryx-list-reorder')).toBeNull()
    expect(inputHandle.getAttribute('data-astryx-list-reorder')).toBeNull()
    detach()
  })

  it('warns and does nothing for document.body, duplicate attach, and shadow roots', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const reorderable = createReorderable<string>({ onReorder: () => {} })

    reorderable.attach(document.body, { items: () => [] }).detach()
    expect(warn).toHaveBeenCalled()

    const { container, rows } = buildList(['Only'])
    const first = reorderable.attach(container, { items: () => rows })
    reorderable.attach(container, { items: () => rows }).detach()
    expect(rows[0].handle.getAttribute('data-astryx-list-reorder')).toBe('')
    first.detach()

    const host = document.createElement('div')
    document.body.appendChild(host)
    const shadow = host.attachShadow({ mode: 'open' })
    const shadowList = document.createElement('ul')
    const li = document.createElement('li')
    const handle = document.createElement('button')
    li.appendChild(handle)
    shadowList.appendChild(li)
    shadow.appendChild(shadowList)
    const shadowAttach = reorderable.attach(shadowList, {
      items: () => [{ key: 's1', element: li, handle }],
    })
    expect(handle.getAttribute('data-astryx-list-reorder')).toBeNull()
    shadowAttach.detach()
  })
})
