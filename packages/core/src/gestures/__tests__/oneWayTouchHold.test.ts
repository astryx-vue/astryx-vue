import { describe, expect, it, vi } from 'vitest'
import { couldPanAlongMainAxis } from '../nativeScroll'
import { holdOneWayTouch } from '../oneWayTouchHold'
import { classifyPan } from '../panDirection'
import { registerTouchHold } from '../touchHold'

function makeTouchEvent(type: string, x: number, y: number, identifier = 1, count = 1, cancelable = true): TouchEvent {
  const touch = { identifier, clientX: x, clientY: y } as Touch
  const touches = Array.from({ length: count }, (_, i) => ({ identifier: i + 1, clientX: x, clientY: y }) as Touch)
  const event = new Event(type, { bubbles: true, cancelable }) as TouchEvent
  Object.defineProperty(event, 'touches', { value: type === 'touchend' || type === 'touchcancel' ? [] : touches })
  Object.defineProperty(event, 'changedTouches', { value: [touch] })
  return event
}

describe('panDirection classifyPan', () => {
  it('classifies one-way directions and diagonals', () => {
    expect(classifyPan('down', 1, { x: 0, y: 5 })).toBe('begin')
    expect(classifyPan('down', 1, { x: 0, y: -5 })).toBe('fail')
    expect(classifyPan('down', 1, { x: 5, y: 0 })).toBe('fail')
    expect(classifyPan('down', 1, { x: 5, y: 5 })).toBe('wait')
    expect(classifyPan('any', 1, { x: 1, y: 0 })).toBe('begin')
  })
})

describe('couldPanAlongMainAxis', () => {
  it('checks scrollability only along the dominant axis', () => {
    const canScroll = vi.fn(() => true)
    expect(couldPanAlongMainAxis({ canScroll }, 10, 2)).toBe(true)
    expect(canScroll).toHaveBeenCalledWith(10, 0)
    canScroll.mockClear()
    expect(couldPanAlongMainAxis({ canScroll }, 2, -10)).toBe(true)
    expect(canScroll).toHaveBeenCalledWith(0, -10)
  })
})

describe('holdOneWayTouch', () => {
  it('holds touches moving in the configured direction and prevents default', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const hold = holdOneWayTouch(el, {
      direction: () => 'down',
      shouldReceive: () => true,
    })

    el.dispatchEvent(makeTouchEvent('touchstart', 50, 50))
    expect(hold.state).toBe('pending')

    const move = makeTouchEvent('touchmove', 50, 62)
    el.dispatchEvent(move)
    expect(hold.state).toBe('held')
    expect(move.defaultPrevented).toBe(true)

    el.dispatchEvent(makeTouchEvent('touchend', 50, 62))
    expect(hold.state).toBe('none')
    hold.stop()
    el.remove()
  })

  it('releases touches moving opposite, sideways, or with a second finger', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const hold = holdOneWayTouch(el, {
      direction: () => 'down',
      shouldReceive: () => true,
    })

    el.dispatchEvent(makeTouchEvent('touchstart', 50, 50))
    const opposite = makeTouchEvent('touchmove', 50, 40)
    el.dispatchEvent(opposite)
    expect(hold.state).toBe('released')
    expect(opposite.defaultPrevented).toBe(false)

    el.dispatchEvent(makeTouchEvent('touchstart', 50, 50))
    el.dispatchEvent(makeTouchEvent('touchmove', 50, 60, 1, 2))
    expect(hold.state).toBe('released')

    hold.stop()
    el.remove()
  })

  it('ignores touches refused by shouldReceive or layer holdsTouch', () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const hold = holdOneWayTouch(el, {
      direction: () => 'down',
      shouldReceive: () => false,
    })
    el.dispatchEvent(makeTouchEvent('touchstart', 10, 10))
    expect(hold.state).toBe('none')
    hold.stop()

    const unregister = registerTouchHold(node => node === el)
    const hold2 = holdOneWayTouch(el, {
      direction: () => 'down',
      shouldReceive: () => true,
    })
    el.dispatchEvent(makeTouchEvent('touchstart', 10, 10))
    expect(hold2.state).toBe('none')
    hold2.stop()
    unregister()
    el.remove()
  })
})
