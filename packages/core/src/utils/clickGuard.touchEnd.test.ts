/**
 * @file clickGuard.touchEnd.test.ts
 * @input Uses vitest and jsdom
 * @output Armed with the touch's target, the guard cancels that touch's
 *   touchend also after the target leaves the document, and only once; armed
 *   to stay after the cancelled touchend, it takes the browser's late
 *   mousedown, mouseup and click, lets a page's own through, restarts its
 *   window at the touchend, and still disarms at the next pointerdown
 * @position Unit tests of packages/core/src/utils/clickGuard.ts
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  __resetClickGuardForTest,
  __setEventTrustForTest,
  armClickGuard,
  CLICK_GUARD_WINDOW_MS,
  isClickGuardArmed,
} from './clickGuard'

// jsdom sends no trusted event. The events in this set stand in for the
// browser's own (./clickGuard.ts).
const browserEvents = new WeakSet<Event>()
beforeEach(() => {
  __setEventTrustForTest(event => browserEvents.has(event))
})
afterEach(() => {
  __setEventTrustForTest(null)
  __resetClickGuardForTest()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mouseEvent(type: 'click' | 'mousedown' | 'mouseup', target: EventTarget, detail = 1): MouseEvent {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, detail })
  target.dispatchEvent(event)
  return event
}

/** A mouse event or click that the browser itself sends, with `detail` 1. */
function browserMouse(type: 'click' | 'mousedown' | 'mouseup', target: EventTarget): MouseEvent {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, detail: 1 })
  browserEvents.add(event)
  target.dispatchEvent(event)
  return event
}

function touchEnd(target: EventTarget): Event {
  const event = new Event('touchend', { bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  return event
}

function touchEndOf(target: EventTarget, identifier: number): Event {
  const event = new Event('touchend', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'changedTouches', { value: [{ identifier, target }] })
  target.dispatchEvent(event)
  return event
}

function button(): HTMLButtonElement {
  const element = document.createElement('button')
  document.body.append(element)
  return element
}

function onWindow(types: string[], listener: (event: Event) => void): () => void {
  for (const type of types)
    window.addEventListener(type, listener)
  return () => {
    for (const type of types)
      window.removeEventListener(type, listener)
  }
}

describe('clickGuard: the touch\'s own touchend', () => {
  it('armed with the touch\'s target, cancels that touch\'s touchend after the target leaves the document, where the window never hears it (spec:AST-094 FR21)', () => {
    const target = button()
    armClickGuard(document, {
      staysInstalled: true,
      cancelsTouchEnd: true,
      touchIdentifier: 7,
      touchTarget: target,
    })
    // The pick closed the menu: the row the touch began on is gone.
    target.remove()
    expect(touchEndOf(target, 7).defaultPrevented).toBe(true)
    expect(isClickGuardArmed(document)).toBe(false)
    // Disarmed, it leaves the target's next touchend alone.
    expect(touchEndOf(target, 7).defaultPrevented).toBe(false)
  })

  it('armed with the touch\'s target, cancels a touchend the window hears only once', () => {
    const target = button()
    const onTouchEnd = vi.fn((event: Event) => event.defaultPrevented)
    target.addEventListener('touchend', onTouchEnd)
    armClickGuard(document, { cancelsTouchEnd: true, touchIdentifier: 7, touchTarget: target })
    expect(touchEndOf(target, 7).defaultPrevented).toBe(true)
    expect(onTouchEnd).toHaveBeenCalledTimes(1)
    expect(isClickGuardArmed(document)).toBe(false)
  })
})

describe('clickGuard: staying armed after the cancelled touchend', () => {
  it('takes the compatibility mousedown, mouseup and click that WebKit can still send in a Home Screen web app (spec:AST-094 FR21)', () => {
    const target = button()
    const onPage = vi.fn()
    const stop = onWindow(['mousedown', 'mouseup', 'click'], onPage)
    try {
      armClickGuard(document, { staysInstalled: true, cancelsTouchEnd: true, staysArmedAfterTouchEnd: true })
      expect(touchEnd(target).defaultPrevented).toBe(true)
      expect(isClickGuardArmed(document)).toBe(true)
      // A keyboard's or a screen reader's click still passes.
      expect(mouseEvent('click', target, 0).defaultPrevented).toBe(false)
      onPage.mockClear()
      expect(browserMouse('mousedown', target).defaultPrevented).toBe(true)
      expect(browserMouse('mouseup', target).defaultPrevented).toBe(true)
      expect(browserMouse('click', target).defaultPrevented).toBe(true)
      expect(onPage).not.toHaveBeenCalled()
      // The click spends it: the next mousedown and click are the page's.
      expect(isClickGuardArmed(document)).toBe(false)
      expect(browserMouse('mousedown', target).defaultPrevented).toBe(false)
      expect(browserMouse('click', target).defaultPrevented).toBe(false)
    }
    finally {
      stop()
    }
  })

  it('lets a page\'s own mousedown, mouseup and click act: no tracked gesture is behind them', () => {
    const target = button()
    const onPage = vi.fn()
    const stop = onWindow(['mousedown', 'mouseup', 'click'], onPage)
    try {
      armClickGuard(document, { staysInstalled: true, cancelsTouchEnd: true, staysArmedAfterTouchEnd: true })
      expect(touchEnd(target).defaultPrevented).toBe(true)
      // A script's dispatchEvent, with detail 1.
      expect(mouseEvent('mousedown', target).defaultPrevented).toBe(false)
      expect(mouseEvent('mouseup', target).defaultPrevented).toBe(false)
      expect(mouseEvent('click', target).defaultPrevented).toBe(false)
      expect(onPage).toHaveBeenCalledTimes(3)
    }
    finally {
      stop()
    }
  })

  it('keeps a full window from the cancelled touchend, and still disarms at the next pointerdown', () => {
    vi.useFakeTimers()
    const target = button()
    armClickGuard(document, { cancelsTouchEnd: true, staysArmedAfterTouchEnd: true })
    // A busy main thread can hold the touchend until late in the window.
    vi.advanceTimersByTime(CLICK_GUARD_WINDOW_MS - 50)
    expect(touchEnd(target).defaultPrevented).toBe(true)
    vi.advanceTimersByTime(100)
    expect(isClickGuardArmed(document)).toBe(true)
    vi.advanceTimersByTime(CLICK_GUARD_WINDOW_MS)
    expect(isClickGuardArmed(document)).toBe(false)
    expect(browserMouse('click', target).defaultPrevented).toBe(false)

    armClickGuard(document, { cancelsTouchEnd: true, staysArmedAfterTouchEnd: true })
    expect(touchEnd(target).defaultPrevented).toBe(true)
    // A new press is a new gesture: its click is the page's.
    target.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(isClickGuardArmed(document)).toBe(false)
    expect(browserMouse('mousedown', target).defaultPrevented).toBe(false)
    expect(browserMouse('click', target).defaultPrevented).toBe(false)
  })
})
