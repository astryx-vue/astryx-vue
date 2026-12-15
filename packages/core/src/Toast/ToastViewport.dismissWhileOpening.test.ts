import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { toastStore } from './store.js'
import { loadToastCard } from './toastCard.js'
import ToastViewport from './ToastViewportSurface.vue'

// 视口里的卡片单独按需加载，挂载视口之前先加载好。
beforeAll(loadToastCard)

enableAutoUnmount(afterEach)

const proto = HTMLElement.prototype as unknown as Record<string, unknown>

afterEach(() => {
  delete proto.getAnimations
  toastStore.toasts.splice(0)
  vi.useRealTimers()
  document.body.innerHTML = ''
})

async function dismissRightAway(animations: unknown[]): Promise<number> {
  vi.useFakeTimers()
  proto.getAnimations = () => animations
  mount(ToastViewport, { attachTo: document.body })
  const id = toastStore.add({ body: 'Saved' })!
  await nextTick()
  toastStore.requestClose(id)
  await nextTick()
  await nextTick()
  return toastStore.toasts.length
}

describe('a toast dismissed while it opens', () => {
  it('leaves the stack at once when its row starts no collapse', async () => {
    expect(await dismissRightAway([])).toBe(0)
  })

  it('waits for the row collapse when the browser runs one', async () => {
    expect(await dismissRightAway([{ transitionProperty: 'grid-template-rows' }])).toBe(1)
  })
})
