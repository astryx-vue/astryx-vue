/**
 * @file clearLeftoverTimers.ts
 * 每个测试文件跑完时，清掉还没触发的计时器。
 *
 * 动效引擎在动画结尾会挂几个收尾计时器（retire.ts），按设计它们跟着元素活，
 * 测试里不一定有人调 dispose。文件跑完后测试环境会被拆掉，requestAnimationFrame
 * 这些浏览器全局随之消失；要是收尾计时器恰好在拆除过程中触发，就会报
 * `requestAnimationFrame is not defined`，让一个本来全绿的文件偶发失败。
 * 这里记下每个还在等的计时器，在文件最后一个 afterAll 里统一清掉。
 * @position vitest.config.ts 的 test.setupFiles
 */

import { afterAll } from 'vitest'

type Handle = ReturnType<typeof setTimeout>

const pending = new Set<Handle>()
const realSetTimeout = globalThis.setTimeout
const realClearTimeout = globalThis.clearTimeout

function trackedSetTimeout(callback: (...args: unknown[]) => void, delay?: number, ...args: unknown[]): Handle {
  const handle = realSetTimeout((...callbackArgs: unknown[]) => {
    pending.delete(handle)
    callback(...callbackArgs)
  }, delay, ...args)
  pending.add(handle)
  return handle
}

function trackedClearTimeout(handle: Handle | undefined): void {
  if (handle != null)
    pending.delete(handle)
  realClearTimeout(handle)
}

globalThis.setTimeout = Object.assign(trackedSetTimeout, realSetTimeout) as typeof setTimeout
globalThis.clearTimeout = trackedClearTimeout as typeof clearTimeout

afterAll(() => {
  for (const handle of pending)
    realClearTimeout(handle)
  pending.clear()
})
