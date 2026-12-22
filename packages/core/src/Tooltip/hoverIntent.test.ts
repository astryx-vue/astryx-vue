import type { HoverIntent, HoverOwner } from './hoverIntent.js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HoverGestureRecognizer } from './hoverIntent.js'

function createMember(overrides: Partial<HoverOwner> = {}) {
  let open = false
  const recognizer = new HoverGestureRecognizer()
  const show = vi.fn(() => {
    open = true
  })
  const hide = vi.fn(() => {
    open = false
  })
  const owner: HoverOwner = {
    canShow: () => true,
    joinsGroup: () => true,
    isOpen: () => open,
    show,
    hide,
    ...overrides,
  }
  return { recognizer, owner, show, hide }
}

const GROUP: HoverIntent = { enterMs: 200, exitMs: 100, group: 'test-hover-group' }

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('hover gesture recognizer', () => {
  it('waits enterMs for the first member, then hands off at once inside the same document', () => {
    const a = createMember()
    const b = createMember()

    a.recognizer.enter(document, GROUP, a.owner)
    vi.advanceTimersByTime(199)
    expect(a.show).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(a.show).toHaveBeenCalledOnce()

    b.recognizer.enter(document, GROUP, b.owner)
    expect(a.hide).toHaveBeenCalledOnce()
    expect(b.show).toHaveBeenCalledOnce()

    b.recognizer.leave(GROUP, b.hide)
    vi.advanceTimersByTime(100)
    expect(b.hide).toHaveBeenCalledOnce()

    // 组内已无打开成员后，再次移入需要重新等待 enterMs。
    a.recognizer.enter(document, GROUP, a.owner)
    expect(a.show).toHaveBeenCalledOnce()
    vi.advanceTimersByTime(200)
    expect(a.show).toHaveBeenCalledTimes(2)
  })

  it('keeps hand-off scoped to one document', () => {
    const otherDoc = document.implementation.createHTMLDocument('other')
    const a = createMember()
    const b = createMember()

    a.recognizer.enter(document, GROUP, a.owner)
    vi.advanceTimersByTime(200)
    expect(a.show).toHaveBeenCalledOnce()

    b.recognizer.enter(otherDoc, GROUP, b.owner)
    expect(b.show).not.toHaveBeenCalled()
    expect(a.hide).not.toHaveBeenCalled()

    vi.advanceTimersByTime(200)
    expect(b.show).toHaveBeenCalledOnce()
  })

  it('leaves the group on closed(), and keeps non-joining members out of hand-off', () => {
    const a = createMember()
    const b = createMember({ joinsGroup: () => false })
    const c = createMember()

    a.recognizer.enter(document, GROUP, a.owner)
    vi.advanceTimersByTime(200)
    a.recognizer.closed()

    c.recognizer.enter(document, GROUP, c.owner)
    expect(c.show).not.toHaveBeenCalled()
    vi.advanceTimersByTime(200)
    expect(c.show).toHaveBeenCalledOnce()

    b.recognizer.enter(document, GROUP, b.owner)
    expect(b.show).not.toHaveBeenCalled()
    expect(c.hide).not.toHaveBeenCalled()
    vi.advanceTimersByTime(200)
    expect(b.show).toHaveBeenCalledOnce()
  })
})
