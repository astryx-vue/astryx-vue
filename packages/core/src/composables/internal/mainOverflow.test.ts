import type { FakeResizeObserver } from '../testing/fakeResizeObserver.js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installFakeResizeObserver } from '../testing/fakeResizeObserver.js'
import { observeMainOverflow } from './mainOverflow.js'

/** 一个溢出的主区域，每读一次 scrollHeight 记一笔。 */
function overflowingMain(): { main: HTMLElement, reads: ReturnType<typeof vi.fn> } {
  const main = document.createElement('main')
  main.append(document.createElement('p'), document.createElement('p'))
  document.body.append(main)
  const reads = vi.fn()
  const box = { clientWidth: 200, clientHeight: 100, scrollWidth: 200, scrollTop: 0, scrollLeft: 0 }
  for (const key of Object.keys(box) as (keyof typeof box)[])
    Object.defineProperty(main, key, { configurable: true, get: () => box[key] })
  Object.defineProperty(main, 'scrollHeight', {
    configurable: true,
    get: () => {
      reads()
      return 400
    },
  })
  main.style.overflowY = 'auto'
  return { main, reads }
}

let resizeObserver: FakeResizeObserver
beforeEach(() => {
  resizeObserver = installFakeResizeObserver()
})
afterEach(() => {
  resizeObserver.restore()
  document.body.innerHTML = ''
})

describe('observeMainOverflow', () => {
  it('reads no layout while it attaches; the first resize notification measures at once', () => {
    const { main, reads } = overflowingMain()
    const onChange = vi.fn()
    const stop = observeMainOverflow(main, onChange)
    expect(reads).not.toHaveBeenCalled()

    // 主区域和两个子元素在同一轮通知里一起到：只量一遍。
    resizeObserver.notify()
    expect(reads).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith(true)
    stop()
  })

  it('signals before the first notification read nothing', async () => {
    const { main, reads } = overflowingMain()
    const stop = observeMainOverflow(main, () => {})
    window.dispatchEvent(new Event('resize'))
    main.append(document.createElement('p'))
    await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))
    expect(reads).not.toHaveBeenCalled()
    stop()
  })

  it('measures at once where no ResizeObserver exists', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    try {
      const { main } = overflowingMain()
      const onChange = vi.fn()
      const stop = observeMainOverflow(main, onChange)
      expect(onChange).toHaveBeenCalledWith(true)
      stop()
    }
    finally {
      vi.unstubAllGlobals()
    }
  })
})
