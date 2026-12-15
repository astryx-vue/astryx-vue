/**
 * @file ListInput.addAnchor.test.ts
 * @input vitest (happy-dom)、真实的 ListInput，套在打桩了滚动尺寸和盒子位置的滚动容器里
 * @output 鼠标点「添加」后，新记录插进来时「添加」留在指针下：从最近的、刚开始能滚的容器往外逐层滚，
 *   立即滚动、不写样式，下一帧再复查；按下时量的位置压过之后失焦校验带来的布局变化；
 *   新字段被某一层裁剪容器挡住时让它露出来
 */
import type { Component, VNodeChild } from 'vue'
import type { ListInputColumn } from './types.js'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import ListInput from './ListInput.vue'

interface Guest {
  id: string
  name: string
}

const guests: Guest[] = [
  { id: 'ada', name: 'Ada' },
  { id: 'grace', name: 'Grace' },
]

const ListComponent = ListInput as unknown as Component

function nameColumn(onBlur?: () => void): ListInputColumn<Guest> {
  return {
    key: 'name',
    header: 'Name',
    renderInput: ({ item, label, updateItem }) => h('input', {
      'aria-label': label,
      'value': item.name,
      'onInput': (event: Event) => updateItem({ ...item, name: (event.target as HTMLInputElement).value }, 'name'),
      onBlur,
    }) as VNodeChild,
  }
}

function createRect(top: number): DOMRect {
  return { x: 0, y: top, top, right: 400, bottom: top + 40, left: 0, width: 400, height: 40, toJSON: () => ({}) } as DOMRect
}

/** 在两层（或一层）滚动容器里挂一个受控的 ListInput。 */
function mountInScrollers(options: {
  initialValue: Guest[]
  scrollers: Record<string, string>[]
  onBlur?: () => void
  getItemStatus?: (guest: Guest) => { type: 'error', message: string } | undefined
}) {
  const value = ref<Guest[]>([...options.initialValue])
  const Harness = defineComponent({
    setup() {
      return () => options.scrollers.reduceRight<VNodeChild>(
        (child, attrs) => h('div', attrs, [child]),
        h(ListComponent, {
          'label': 'Guests',
          'itemName': 'guest',
          'modelValue': value.value,
          'getItemKey': (guest: Guest) => guest.id,
          'createItem': () => ({ id: 'linus', name: 'Linus' }),
          'columns': [nameColumn(options.onBlur)],
          'getItemStatus': options.getItemStatus,
          'onUpdate:modelValue': (next: Guest[]) => {
            value.value = next
          },
        }),
      )
    },
  })
  return mount(Harness, { attachTo: document.body })
}

/** 给滚动容器打桩：可见高度、内容高度（可以随记录数变）和夹在可滚范围里的 scrollTop。 */
function stubScroller(element: HTMLElement, clientHeight: number, scrollHeight: () => number): () => number {
  let top = 0
  Object.defineProperties(element, {
    clientHeight: { configurable: true, value: clientHeight },
    scrollHeight: { configurable: true, get: scrollHeight },
    scrollTop: {
      configurable: true,
      get: () => top,
      set: (next: number) => {
        top = Math.max(0, Math.min(next, scrollHeight() - clientHeight))
      },
    },
  })
  return () => top
}

function records(): number {
  return document.querySelectorAll('.astryx-list-input__item').length
}

function addButton(): HTMLButtonElement {
  return [...document.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent?.trim() === 'Add guest')!
}

function addAction(): HTMLElement {
  return document.querySelector<HTMLElement>('.astryx-list-input__action-row')!
}

function clickWithMouse(button: HTMLElement): void {
  button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
}

function input(name: string): HTMLInputElement {
  return [...document.querySelectorAll<HTMLInputElement>('input')].find(element => element.value === name)!
}

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('listInput keeps Add under the pointer', () => {
  it('keeps Add under the pointer in the nearest newly scrollable container', async () => {
    mountInScrollers({
      initialValue: guests,
      scrollers: [
        { 'data-outer-scroll': '', 'style': 'height: 240px; overflow-y: auto' },
        { 'data-inner-scroll': '', 'style': 'height: 160px; overflow-y: auto; scroll-behavior: smooth' },
      ],
    })
    const outer = document.querySelector<HTMLElement>('[data-outer-scroll]')!
    const inner = document.querySelector<HTMLElement>('[data-inner-scroll]')!
    stubScroller(outer, 240, () => 400)
    stubScroller(inner, 160, () => (records() >= 3 ? 180 : 160))
    outer.scrollTop = 10
    const setScrollStyle = vi.spyOn(inner.style, 'setProperty')
    const scrollBy = vi.fn(function (this: HTMLElement, options?: ScrollToOptions) {
      this.scrollTop += options?.top ?? 0
    })
    inner.scrollBy = scrollBy as unknown as typeof inner.scrollBy
    outer.scrollBy = scrollBy as unknown as typeof outer.scrollBy
    const frames: FrameRequestCallback[] = []
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    vi.spyOn(addAction(), 'getBoundingClientRect').mockImplementation(() =>
      createRect(records() * 40 - inner.scrollTop - outer.scrollTop))
    const initialTop = addAction().getBoundingClientRect().top

    clickWithMouse(addButton())
    await nextTick()

    expect(inner.scrollTop).toBe(20)
    expect(outer.scrollTop).toBe(30)
    // 立即滚动压过页面的平滑滚动，不往滚动容器上写样式。
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'instant' }))
    expect(setScrollStyle).not.toHaveBeenCalled()
    expect(inner.style.scrollBehavior).toBe('smooth')
    expect(addAction().getBoundingClientRect().top).toBe(initialTop)
    expect(document.activeElement).toBe(input('Linus'))

    // 浏览器自己的锚定或聚焦又挪了一下，下一帧拉回来。
    outer.scrollTop = 25
    expect(addAction().getBoundingClientRect().top).toBe(initialTop + 5)
    for (const frame of frames.splice(0))
      frame(0)
    expect(outer.scrollTop).toBe(30)
    expect(addAction().getBoundingClientRect().top).toBe(initialTop)
  })

  it('anchors from pointer down before blur-driven validation changes layout', async () => {
    const isTouched = ref(false)
    mountInScrollers({
      initialValue: [guests[0]!],
      scrollers: [{ 'data-blur-scroll': '', 'style': 'height: 100px; overflow-y: auto' }],
      onBlur: () => {
        isTouched.value = true
      },
      getItemStatus: guest => isTouched.value && guest.id === 'ada' ? { type: 'error', message: 'Review this guest' } : undefined,
    })
    const scrollRoot = document.querySelector<HTMLElement>('[data-blur-scroll]')!
    stubScroller(scrollRoot, 100, () => 400)
    scrollRoot.scrollBy = function (this: HTMLElement, options?: ScrollToOptions) {
      this.scrollTop += options?.top ?? 0
    } as typeof scrollRoot.scrollBy
    const hasStatus = () => document.body.textContent?.includes('Review this guest') === true
    vi.spyOn(addAction(), 'getBoundingClientRect').mockImplementation(() =>
      createRect(records() * 40 + (hasStatus() ? 20 : 0) - scrollRoot.scrollTop))
    const initialTop = addAction().getBoundingClientRect().top
    const firstInput = input('Ada')
    firstInput.focus()

    addButton().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, isPrimary: true, pointerId: 21 }))
    firstInput.blur()
    await nextTick()
    expect(hasStatus()).toBe(true)
    expect(addAction().getBoundingClientRect().top).toBe(initialTop + 20)

    clickWithMouse(addButton())
    await nextTick()

    expect(scrollRoot.scrollTop).toBe(60)
    expect(addAction().getBoundingClientRect().top).toBe(initialTop)
    expect(document.activeElement).toBe(input('Linus'))
  })

  it('checks every clipping ancestor before preserving focused-field visibility', async () => {
    mountInScrollers({
      initialValue: guests,
      scrollers: [
        { 'data-outer-clip': '', 'style': 'height: 80px; overflow-y: auto' },
        { 'data-inner-clip': '', 'style': 'height: 160px; overflow-y: auto' },
      ],
    })
    stubScroller(document.querySelector<HTMLElement>('[data-outer-clip]')!, 80, () => 400)
    stubScroller(document.querySelector<HTMLElement>('[data-inner-clip]')!, 160, () => 400)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this instanceof HTMLInputElement && this.value === 'Linus' ? createRect(100) : createRect(0)
    })
    const scrollIntoView = vi.fn()
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })

    clickWithMouse(addButton())
    await nextTick()

    // 新字段在内层里看得见，却被外层挡住：让它露出来优先于把「添加」留在指针下。
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
  })

  it('does not anchor an add from the keyboard', async () => {
    mountInScrollers({
      initialValue: guests,
      scrollers: [{ 'data-key-scroll': '', 'style': 'height: 100px; overflow-y: auto' }],
    })
    const scrollRoot = document.querySelector<HTMLElement>('[data-key-scroll]')!
    stubScroller(scrollRoot, 100, () => 400)
    const scrollBy = vi.fn()
    scrollRoot.scrollBy = scrollBy as unknown as typeof scrollRoot.scrollBy
    vi.spyOn(addAction(), 'getBoundingClientRect').mockImplementation(() => createRect(records() * 40 - scrollRoot.scrollTop))

    addButton().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }))
    await nextTick()

    expect(scrollBy).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(input('Linus'))
  })
})
