import type { HitInsets } from './hitArea.js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { watchHitArea } from './hitAreaWatch.js'

/**
 * 热区的邻居：输入外框算一个邻居；按下时的复查跳过点不到的邻居。
 * 没有真实布局，矩形由 `data-rect`（left,top,width,height）给出。
 */

let frames: FrameRequestCallback[] = []
const stops: Array<() => void> = []

function rectOf(element: Element): DOMRect {
  const [left = 0, top = 0, width = 0, height = 0] = (element.getAttribute('data-rect') ?? '').split(',').map(Number)
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }
}

async function runFrames(): Promise<void> {
  await Promise.resolve()
  while (frames.length > 0) {
    const due = frames
    frames = []
    due.forEach(frame => frame(0))
  }
  await Promise.resolve()
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, rect: string, parent: Element = document.body): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  element.setAttribute('data-rect', rect)
  parent.append(element)
  return element
}

function watch(element: HTMLElement): { last: () => HitInsets | null } {
  let last: HitInsets | null = null
  stops.push(watchHitArea(element, (insets) => {
    last = insets
  }))
  return { last: () => last }
}

function pointerdown(target: Element, x: number, y: number): void {
  const event = new Event('pointerdown', { bubbles: true, cancelable: true })
  Object.assign(event, { clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: 'touch', isPrimary: true })
  target.dispatchEvent(event)
}

function click(target: Element): MouseEvent {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })
  target.dispatchEvent(event)
  return event
}

beforeEach(() => {
  frames = []
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  vi.stubGlobal('IntersectionObserver', undefined)
  vi.stubGlobal('ResizeObserver', undefined)
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return rectOf(this)
  })
})

afterEach(() => {
  stops.splice(0).forEach(stop => stop())
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('输入外框算一个邻居', () => {
  it('旁边按钮的热区停在外框边上，框里的清除按钮和输入框照常分热区', async () => {
    const frame = make('div', '0,0,100,32')
    frame.className = 'astryx-text-input'
    make('input', '8,6,64,20', frame)
    const clear = make('button', '76,8,16,16', frame)
    const add = make('button', '104,0,32,32')
    const addState = watch(add)
    const clearState = watch(clear)
    await runFrames()
    // 外框和按钮隔 4px，各占一半；没有外框时按钮会长到离输入框一半处（6px）。
    expect(addState.last()?.left).toBe(2)
    expect(clearState.last()?.left).toBe(2)
  })

  it('缓存里的输入框挪进挪出外框，外框每次重新找', async () => {
    const frame = make('div', '0,0,100,32')
    frame.className = 'astryx-number-input'
    const input = make('input', '8,6,84,20')
    const add = make('button', '104,0,32,32')
    const state = watch(add)
    await runFrames()
    expect(state.last()?.left).toBe(6)
    frame.append(input)
    window.dispatchEvent(new Event('resize'))
    await runFrames()
    expect(state.last()?.left).toBe(2)
    document.body.append(input)
    window.dispatchEvent(new Event('resize'))
    await runFrames()
    expect(state.last()?.left).toBe(6)
  })

  it('选择器按它的触发框算', async () => {
    const field = make('div', '0,0,100,32')
    field.className = 'astryx-selector-field'
    make('button', '8,6,84,20', field)
    const add = make('button', '104,0,32,32')
    const state = watch(add)
    await runFrames()
    expect(state.last()?.left).toBe(2)
  })
})

describe('按下时的复查跳过点不到的邻居', () => {
  async function tapBeside(neighbour: (element: HTMLButtonElement) => void): Promise<MouseEvent> {
    const save = make('button', '0,0,80,28')
    watch(save)
    const other = make('button', '0,32,80,28')
    neighbour(other)
    await runFrames()
    pointerdown(save, 40, 31)
    return click(save)
  }

  it('能点的邻居离得更近：这一下作废', async () => {
    expect((await tapBeside(() => {})).defaultPrevented).toBe(true)
  })

  it('禁用的邻居', async () => {
    expect((await tapBeside((element) => {
      element.disabled = true
    })).defaultPrevented).toBe(false)
  })

  it('inert 子树里的邻居', async () => {
    expect((await tapBeside((element) => {
      const wrapper = document.createElement('div')
      wrapper.setAttribute('inert', '')
      element.replaceWith(wrapper)
      wrapper.append(element)
    })).defaultPrevented).toBe(false)
  })

  it('pointer-events: none 的邻居', async () => {
    expect((await tapBeside((element) => {
      element.style.pointerEvents = 'none'
    })).defaultPrevented).toBe(false)
  })

  it('visibility: hidden 的邻居', async () => {
    expect((await tapBeside((element) => {
      element.style.visibility = 'hidden'
    })).defaultPrevented).toBe(false)
  })

  it('透明的邻居照样接点击', async () => {
    expect((await tapBeside((element) => {
      element.style.opacity = '0'
    })).defaultPrevented).toBe(true)
  })
})
