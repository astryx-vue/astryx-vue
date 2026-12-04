import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountComposable } from './testing/mountComposable.js'
import { useScrollOverflow } from './useScrollOverflow.js'

interface Geometry {
  scrollWidth: number
  clientWidth: number
  scrollLeft: number
}

/** 一个横向滚动条：几何量从桩里读，`rendered` 决定 `checkVisibility()` 的答案。 */
function strip(geometry: Geometry, rendered: { value: boolean | undefined }): HTMLElement {
  const el = document.createElement('div')
  Object.defineProperty(el, 'scrollWidth', { configurable: true, get: () => geometry.scrollWidth })
  Object.defineProperty(el, 'clientWidth', { get: () => geometry.clientWidth })
  Object.defineProperty(el, 'scrollLeft', { get: () => geometry.scrollLeft })
  Object.defineProperty(el, 'checkVisibility', {
    get: () => (rendered.value === undefined ? undefined : () => rendered.value!),
  })
  return el
}

const observers: Array<() => void> = []
class FakeResizeObserver {
  constructor(private readonly callback: () => void) {
    observers.push(() => this.callback())
  }

  observe(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
})

afterEach(() => {
  observers.length = 0
  vi.unstubAllGlobals()
})

/** 尺寸观察器送来一次通知，再等这次分发之后的微任务。 */
async function notifyResize(): Promise<void> {
  observers.forEach(fire => fire())
  await Promise.resolve()
}

describe('useScrollOverflow', () => {
  it('绑上时不读布局，第一次尺寸通知分发完之后的微任务里量', async () => {
    const { result } = mountComposable(() => useScrollOverflow())
    const geometry = { scrollWidth: 300, clientWidth: 100, scrollLeft: 0 }
    const reads = vi.fn()
    const el = strip(geometry, { value: true })
    Object.defineProperty(el, 'scrollWidth', {
      get: () => {
        reads()
        return geometry.scrollWidth
      },
    })
    result.scrollRef(el)
    expect(reads).not.toHaveBeenCalled()
    observers.forEach(fire => fire())
    // 同一轮分发里别的回调把内容滚了：第一次测量读到的是滚动之后的偏移。
    geometry.scrollLeft = 200
    expect(reads).not.toHaveBeenCalled()
    await Promise.resolve()
    expect(reads).toHaveBeenCalled()
    expect(result.hasOverflow.value).toBe(true)
    expect(result.overflowStart.value).toBe(true)
    expect(result.overflowEnd.value).toBe(false)

    // 没有尺寸观察器的浏览器绑上就量。
    vi.stubGlobal('ResizeObserver', undefined)
    const plain = mountComposable(() => useScrollOverflow()).result
    plain.scrollRef(strip({ scrollWidth: 300, clientWidth: 100, scrollLeft: 0 }, { value: true }))
    expect(plain.hasOverflow.value).toBe(true)
    expect(plain.overflowStart.value).toBe(false)
    expect(plain.overflowEnd.value).toBe(true)
  })

  it('容器没在渲染时不读布局', async () => {
    const { result } = mountComposable(() => useScrollOverflow())
    result.scrollRef(strip({ scrollWidth: 300, clientWidth: 100, scrollLeft: 0 }, { value: false }))
    await notifyResize()
    expect(result.hasOverflow.value).toBe(false)
  })

  it('藏着时保留上一次的结果，露出来之后的尺寸变化再量', async () => {
    const geometry = { scrollWidth: 300, clientWidth: 100, scrollLeft: 0 }
    const rendered = { value: true as boolean | undefined }
    const { result } = mountComposable(() => useScrollOverflow())
    result.scrollRef(strip(geometry, rendered))
    await notifyResize()
    expect(result.hasOverflow.value).toBe(true)

    rendered.value = false
    geometry.clientWidth = 0
    geometry.scrollWidth = 0
    observers.forEach(fire => fire())
    expect(result.hasOverflow.value).toBe(true)

    rendered.value = true
    geometry.clientWidth = 400
    geometry.scrollWidth = 400
    observers.forEach(fire => fire())
    expect(result.hasOverflow.value).toBe(false)
  })

  it('藏着时被脚本滚动照样量，同样大小露出来时已经是对的', () => {
    const geometry = { scrollWidth: 300, clientWidth: 100, scrollLeft: 0 }
    const rendered = { value: true as boolean | undefined }
    const { result } = mountComposable(() => useScrollOverflow())
    const el = strip(geometry, rendered)
    result.scrollRef(el)
    rendered.value = false
    geometry.scrollLeft = 200
    el.dispatchEvent(new Event('scroll'))
    expect(result.overflowStart.value).toBe(true)
    expect(result.overflowEnd.value).toBe(false)
  })

  it('没有 checkVisibility 的浏览器照常量', async () => {
    const { result } = mountComposable(() => useScrollOverflow())
    result.scrollRef(strip({ scrollWidth: 300, clientWidth: 100, scrollLeft: 0 }, { value: undefined }))
    await notifyResize()
    expect(result.hasOverflow.value).toBe(true)
  })
})
