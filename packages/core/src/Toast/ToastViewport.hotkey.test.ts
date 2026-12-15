import type { Component } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { toastStore } from './store.js'
import { loadToastCard } from './toastCard.js'
import ToastViewport from './ToastViewportSurface.vue'

// 视口里的卡片单独按需加载，挂载视口之前先加载好。
beforeAll(loadToastCard)

enableAutoUnmount(afterEach)

// 浏览器给离场的行跑收起过渡；happy-dom 不跑 CSS 过渡，这里替它报一个，离场的行就留在 DOM 里。
const proto = HTMLElement.prototype as unknown as Record<string, unknown>

let trigger: HTMLButtonElement

beforeEach(() => {
  proto.getAnimations = () => [{ transitionProperty: 'grid-template-rows' }]
  trigger = document.createElement('button')
  trigger.textContent = 'Trigger'
  document.body.append(trigger)
  trigger.focus()
})

afterEach(() => {
  delete proto.getAnimations
  toastStore.toasts.splice(0)
  document.body.innerHTML = ''
})

function mountViewport() {
  return mount(ToastViewport, { attachTo: document.body })
}

function viewport(): HTMLElement {
  return document.querySelector<HTMLElement>('.astryx-toast-viewport')!
}

function pressF6(): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key: 'F6', bubbles: true, cancelable: true })
  document.activeElement!.dispatchEvent(event)
  return event
}

function rowOf(id: string): HTMLElement {
  return viewport().querySelector<HTMLElement>(`[data-toast-id="${id}"]`)!
}

async function show(options: { body: string, endContent?: Component }): Promise<string> {
  const id = toastStore.add({ isAutoHide: false, ...options })!
  await nextTick()
  return id
}

describe('toastViewport F6', () => {
  it('moves focus to the dismiss button of the newest toast', async () => {
    mountViewport()
    await show({ body: 'Older' })
    const newest = await show({ body: 'Newest' })
    expect(document.activeElement).toBe(trigger)

    const event = pressF6()

    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(rowOf(newest).querySelector('.astryx-toast__close'))
  })

  it('moves focus to a disclosure summary in the newest toast, its first control', async () => {
    mountViewport()
    const id = await show({
      body: 'Sync failed',
      endContent: () => h('details', [h('summary', 'Sync details'), '3 files failed']),
    })

    pressF6()

    expect(document.activeElement).toBe(rowOf(id).querySelector('summary'))
  })

  it('skips a menu checkbox that takes no focus and moves focus to the next control', async () => {
    mountViewport()
    const id = await show({
      body: 'Synced',
      endContent: () => [
        h('span', { 'role': 'menuitemcheckbox', 'aria-checked': 'false' }, 'Pin'),
        h('button', { type: 'button' }, 'Undo'),
      ],
    })

    pressF6()

    expect(document.activeElement?.textContent).toBe('Undo')
    expect(rowOf(id).contains(document.activeElement)).toBe(true)
  })

  it('skips controls that opt out of focus or are disabled', async () => {
    mountViewport()
    await show({
      body: 'Synced',
      endContent: () => [
        h('button', { type: 'button', tabindex: -1 }, 'Hidden'),
        h('button', { type: 'button', disabled: true }, 'Disabled'),
        h('button', { 'type': 'button', 'aria-disabled': 'true' }, 'Unavailable'),
        h('span', { role: 'button', tabindex: 0 }, 'Retry'),
      ],
    })

    pressF6()

    expect(document.activeElement?.textContent).toBe('Retry')
  })

  it('focuses the viewport when no toast left to reach has a control', async () => {
    mountViewport()
    const id = await show({ body: 'Leaving' })
    toastStore.requestClose(id)
    await nextTick()
    expect(rowOf(id)).not.toBeNull()

    pressF6()

    expect(document.activeElement).toBe(viewport())
  })

  it('leaves focus where it is when it is already inside the viewport', async () => {
    mountViewport()
    await show({ body: 'Older', endContent: () => h('button', { type: 'button' }, 'Undo') })
    await show({ body: 'Newest' })
    const undo = [...viewport().querySelectorAll('button')].find(button => button.textContent === 'Undo')!
    undo.focus()

    const event = pressF6()

    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(undo)
  })

  it('does nothing while no toast is showing', async () => {
    mountViewport()
    await nextTick()

    const event = pressF6()

    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('ignores other keys', async () => {
    mountViewport()
    await show({ body: 'Saved' })

    const event = new KeyboardEvent('keydown', { key: 'F5', bubbles: true, cancelable: true })
    trigger.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('returns focus to the element focused before F6 once the last toast is dismissed', async () => {
    mountViewport()
    await show({ body: 'Saved' })
    pressF6()
    const close = document.activeElement as HTMLElement
    expect(close.classList.contains('astryx-toast__close')).toBe(true)

    close.click()
    await nextTick()

    expect(document.activeElement).toBe(trigger)
  })

  it('stops listening once the viewport unmounts', async () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const wrapper = mountViewport()
    await show({ body: 'Saved' })

    wrapper.unmount()

    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
    expect(pressF6().defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(trigger)
    removeSpy.mockRestore()
  })
})

describe('toastViewport landmark', () => {
  it('is a labelled region that takes programmatic focus while toasts show', async () => {
    mountViewport()
    await nextTick()
    expect(viewport().getAttribute('role')).toBeNull()
    expect(viewport().hasAttribute('tabindex')).toBe(false)

    await show({ body: 'Saved' })

    expect(viewport().getAttribute('role')).toBe('region')
    expect(viewport().getAttribute('aria-label')).toBe('Notifications')
    expect(viewport().getAttribute('tabindex')).toBe('-1')
  })
})
