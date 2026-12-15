import { describe, expect, it, vi } from 'vitest'
import { afterGestureClick } from './gestureCounter.js'

function press(): void {
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', pointerId: 1 }))
  document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', pointerId: 1 }))
}

function click(detail: number): void {
  document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, detail }))
}

function nextTask(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0))
}

describe('afterGestureClick', () => {
  it('在这次手势的 click 之后的下一个任务里调一次', async () => {
    const callback = vi.fn()
    press()
    afterGestureClick(callback)
    click(1)
    expect(callback).not.toHaveBeenCalled()
    await nextTask()
    expect(callback).toHaveBeenCalledTimes(1)
    click(1)
    await nextTask()
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('脚本派发的 click 不算', async () => {
    const callback = vi.fn()
    press()
    afterGestureClick(callback)
    click(0)
    await nextTask()
    expect(callback).not.toHaveBeenCalled()
  })

  it('下一次按压开始后就丢掉，之后的 click 不再调', async () => {
    const callback = vi.fn()
    press()
    afterGestureClick(callback)
    press()
    click(1)
    await nextTask()
    expect(callback).not.toHaveBeenCalled()
  })

  it('click 之后、回调之前又按了一下，回调不跑；取消后也不跑', async () => {
    const late = vi.fn()
    press()
    afterGestureClick(late)
    click(1)
    press()
    await nextTask()
    expect(late).not.toHaveBeenCalled()

    const cancelled = vi.fn()
    press()
    const cancel = afterGestureClick(cancelled)
    click(1)
    cancel()
    await nextTask()
    expect(cancelled).not.toHaveBeenCalled()
  })

  it('这次手势的 click 已经跑过时什么都不调', async () => {
    const callback = vi.fn()
    press()
    click(1)
    afterGestureClick(callback)
    await nextTask()
    expect(callback).not.toHaveBeenCalled()
  })
})
