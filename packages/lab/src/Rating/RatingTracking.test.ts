import { TOUCH_QUERY } from '@astryx-vue/core/internal/touch'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Rating from './Rating.vue'

interface Point {
  x: number
  y: number
}

function pointerQuery(coarse: boolean) {
  const original = window.matchMedia
  window.matchMedia = query =>
    query.trim() === TOUCH_QUERY
      ? ({ ...original(query), matches: coarse, addEventListener: () => {}, removeEventListener: () => {} } as MediaQueryList)
      : original(query)
  return () => {
    window.matchMedia = original
  }
}

let time = 1000
function pointer(
  kind: 'touch' | 'pen' | 'mouse',
  type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
  target: EventTarget,
  point: Point,
  pointerId = { touch: 7, pen: 41, mouse: 1 }[kind],
): void {
  time += 16
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(event, {
    pointerId,
    pointerType: kind,
    isPrimary: true,
    button: 0,
    buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
    clientX: point.x,
    clientY: point.y,
  })
  Object.defineProperty(event, 'timeStamp', { value: time })
  target.dispatchEvent(event)
}

function place(element: Element, box: { left: number, top: number, width: number, height: number }): void {
  const rect = {
    left: box.left,
    top: box.top,
    width: box.width,
    height: box.height,
    x: box.left,
    y: box.top,
    right: box.left + box.width,
    bottom: box.top + box.height,
    toJSON: () => ({}),
  } as DOMRect
  element.getBoundingClientRect = () => rect
}

let restorePointer: () => void = () => {}
const wrappers: ReturnType<typeof mount>[] = []

beforeEach(() => {
  vi.useFakeTimers()
  restorePointer = pointerQuery(true)
})

afterEach(() => {
  while (wrappers.length > 0)
    wrappers.pop()!.unmount()
  vi.runOnlyPendingTimers()
  vi.useRealTimers()
  restorePointer()
  document.body.innerHTML = ''
})

async function mountRating(isDisabled = false, isReadOnly = false) {
  const onUpdate = vi.fn()
  const wrapper = mount(Rating, {
    props: {
      'label': 'Score',
      'modelValue': 2,
      'max': 3,
      'isDisabled': isDisabled,
      'isReadOnly': isReadOnly,
      'onUpdate:modelValue': onUpdate,
    },
    attachTo: document.body,
  })
  wrappers.push(wrapper)
  await nextTick()
  const group = wrapper.element as HTMLElement
  const radios = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
  place(group, { left: 100, top: 100, width: 80, height: 24 })
  radios.forEach((r, i) => place(r, { left: 100 + i * 28, top: 100, width: 24, height: 24 }))
  vi.advanceTimersToNextFrame()
  return { wrapper, group, radios, onUpdate }
}

const at = (i: number): Point => ({ x: 112 + i * 28, y: 112 })
const paint = (r: Element) => r.getAttribute('data-astryx-press')

describe('rating 触屏滑选与热区契约', () => {
  it('手指滑选只选中抬起时的星，高亮跟随手指移动', async () => {
    const { radios: r, onUpdate } = await mountRating()
    pointer('touch', 'pointerdown', r[0]!, at(0))
    expect(paint(r[0]!)).toBe('on')
    pointer('touch', 'pointermove', r[0]!, at(1))
    expect(paint(r[0]!)).toBeNull()
    expect(paint(r[1]!)).toBe('on')
    pointer('touch', 'pointermove', r[0]!, at(2))
    expect(paint(r[1]!)).toBeNull()
    expect(paint(r[2]!)).toBe('on')
    expect(onUpdate).not.toHaveBeenCalled()
    pointer('touch', 'pointerup', r[0]!, at(2))
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(3)
    expect(document.activeElement).toBe(r[2])
  })

  it('支持手写笔滑选', async () => {
    const { radios: r, onUpdate } = await mountRating()
    pointer('pen', 'pointerdown', r[0]!, at(0))
    pointer('pen', 'pointermove', r[0]!, at(2))
    expect(paint(r[2]!)).toBe('on')
    pointer('pen', 'pointerup', r[2]!, at(2))
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(3)
  })

  it('滑出组外时取消并清除高亮', async () => {
    const { radios: r, onUpdate } = await mountRating()
    pointer('touch', 'pointerdown', r[0]!, at(0))
    pointer('touch', 'pointermove', r[0]!, { x: 300, y: 300 })
    expect(r.map(paint)).toEqual([null, null, null])
    pointer('touch', 'pointerup', r[0]!, { x: 300, y: 300 })
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('pointercancel 取消选中且不留高亮', async () => {
    const { radios: r, onUpdate } = await mountRating()
    pointer('touch', 'pointerdown', r[0]!, at(0))
    pointer('touch', 'pointercancel', r[0]!, at(0))
    expect(onUpdate).not.toHaveBeenCalled()
    expect(r.map(paint)).toEqual([null, null, null])
  })

  it('第二根手指落下时取消本次滑动', async () => {
    const { radios: r, onUpdate } = await mountRating()
    pointer('touch', 'pointerdown', r[0]!, at(0), 7)
    pointer('touch', 'pointerdown', r[1]!, at(1), 8)
    pointer('touch', 'pointerup', r[0]!, at(2), 7)
    pointer('touch', 'pointerup', r[1]!, at(1), 8)
    expect(onUpdate).not.toHaveBeenCalled()
    expect(r.map(paint)).not.toContain('on')
  })

  it('鼠标滑动交给原生按钮，不触发组跟踪选择', async () => {
    const { group, radios: r, onUpdate } = await mountRating()
    pointer('mouse', 'pointerdown', r[0]!, at(0))
    pointer('mouse', 'pointermove', r[0]!, at(2))
    pointer('mouse', 'pointerup', r[2]!, at(2))
    group.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('粗指针下挂载触控热区类，点在热区扩展范围里归到最近的星', async () => {
    const { group, radios, onUpdate } = await mountRating()
    expect(group.classList.contains('astryx-touch-hit-area-below')).toBe(true)
    for (const radio of radios)
      expect(radio.hasAttribute('data-astryx-press-group-item')).toBe(true)
    pointer('touch', 'pointerdown', group, { x: 112, y: 95 })
    pointer('touch', 'pointerup', group, { x: 112, y: 95 })
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(1)
  })

  it('禁用态不跟踪手指和手写笔', async () => {
    const { radios: r, onUpdate } = await mountRating(true)
    pointer('touch', 'pointerdown', r[0]!, at(0))
    pointer('touch', 'pointermove', r[0]!, at(2))
    pointer('touch', 'pointerup', r[0]!, at(2))
    pointer('pen', 'pointerdown', r[0]!, at(0))
    pointer('pen', 'pointerup', r[2]!, at(2))
    expect(onUpdate).not.toHaveBeenCalled()
    expect(r.map(paint)).not.toContain('on')
  })
})
