import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Dialog from '../Dialog/Dialog.vue'
import { ensureDialogModalApi } from '../Dialog/testUtils.js'
import { resetModalOutletsForTests } from '../layer/modalOutlet.js'
import { toastStore } from './store.js'
import { loadToastCard } from './toastCard.js'
import ToastViewport from './ToastViewportSurface.vue'
import { useToast } from './useToast.js'

// 视口里的卡片单独按需加载，挂载视口之前先加载好。
beforeAll(loadToastCard)

enableAutoUnmount(afterEach)

beforeAll(ensureDialogModalApi)

afterEach(() => {
  for (const toast of [...toastStore.toasts])
    toastStore.finalize(toast.id)
  resetModalOutletsForTests()
  document.body.innerHTML = ''
})

function showToast(body: string): void {
  useToast()({ body, isAutoHide: false })
}

describe('toast viewport and an open dialog', () => {
  it('把视口做成顶层 popover，并带上重新挂载时用的类名', async () => {
    const viewport = mount(ToastViewport, { attachTo: document.body })
    showToast('Saved')
    await nextTick()

    const element = document.body.querySelector('.astryx-toast-viewport')
    expect(element?.getAttribute('popover')).toBe('manual')
    expect(element?.classList.contains('astryx-toast-viewport--rehosting')).toBe(false)

    viewport.unmount()
  })

  it('moves into the open dialog so it stays visible above it', async () => {
    const dialog = mount(Dialog, {
      attachTo: document.body,
      props: { isOpen: true },
      slots: { default: () => h('p', 'Body') },
    })
    const viewport = mount(ToastViewport, { attachTo: document.body })

    showToast('Saved')
    // 搬运要等对话框把进场动画跑完、再等两帧，所以这里是异步的。
    await flushPromises()
    await vi.waitFor(() => {
      expect(document.body.querySelector('dialog')?.contains(document.querySelector('.astryx-toast-viewport'))).toBe(true)
    })

    const element = document.body.querySelector('.astryx-toast-viewport')
    const dialogEl = document.body.querySelector('dialog')
    expect(element).not.toBeNull()
    expect(element?.classList.contains('astryx-layer')).toBe(true)
    expect(dialogEl?.contains(element ?? null)).toBe(true)

    viewport.unmount()
    dialog.unmount()
  })

  it('goes back to the body once the dialog closes', async () => {
    const dialog = mount(Dialog, {
      attachTo: document.body,
      props: { isOpen: true },
      slots: { default: () => h('p', 'Body') },
    })
    const viewport = mount(ToastViewport, { attachTo: document.body })

    showToast('Saved')
    await flushPromises()
    await vi.waitFor(() => {
      expect(document.body.querySelector('dialog')?.contains(document.querySelector('.astryx-toast-viewport'))).toBe(true)
    })

    await dialog.setProps({ isOpen: false })
    await nextTick()

    const element = document.body.querySelector('.astryx-toast-viewport')
    expect(element?.parentElement).toBe(document.body)

    viewport.unmount()
    dialog.unmount()
  })

  it('finalizes an exiting toast when modal rehosting cancels its collapse animation', async () => {
    const viewport = mount(ToastViewport, { attachTo: document.body })
    showToast('Saved')
    await nextTick()

    const toast = toastStore.toasts[0]!
    expect(toast).toBeDefined()

    // Dismiss the toast so it enters exiting state; pretend a grid-template-rows animation was running.
    const row = document.body.querySelector<HTMLElement>(`[data-toast-id="${CSS.escape(toast.id)}"]`)
    let running = true
    if (row) {
      row.getAnimations = () => running ? [{ transitionProperty: 'grid-template-rows' } as unknown as Animation] : []
    }
    toastStore.dismissFromCard(toast.id, 'manual')
    await nextTick()
    expect(toastStore.toasts.some(t => t.id === toast.id && t.isExiting)).toBe(true)

    // Move viewport into a newly opened dialog; the DOM move cancels the collapse transition.
    running = false
    const dialog = mount(Dialog, {
      attachTo: document.body,
      props: { isOpen: true },
      slots: { default: () => h('p', 'Body') },
    })
    await flushPromises()
    await vi.waitFor(() => {
      expect(toastStore.toasts.find(t => t.id === toast.id)).toBeUndefined()
    })
    expect(document.body.querySelector(`[data-toast-id="${CSS.escape(toast.id)}"]`)).toBeNull()
    expect(document.body.querySelector('.astryx-toast-viewport')?.getAttribute('role')).toBeNull()

    viewport.unmount()
    dialog.unmount()
  })
})
