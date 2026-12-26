import type { Component } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { resetMenuPress } from '../composables/useMenuPress.js'
import ContextMenu from '../ContextMenu/ContextMenu.vue'
import ContextMenuItem from '../ContextMenu/ContextMenuItem.vue'
import { loadContextMenuSurface } from '../ContextMenu/lazyContextMenuSurface.js'
import DropdownMenu from '../DropdownMenu/DropdownMenu.vue'
import DropdownMenuItem from '../DropdownMenu/DropdownMenuItem.vue'
import Popover from '../Popover/Popover.vue'
import BottomSheet from './BottomSheet.vue'
import { resetBottomSheetLoaderForTest } from './lazyBottomSheet.js'

/** 加载函数：前 `failures` 次失败，之后加载真正的 BottomSheet。 */
function flakyImport(failures: number) {
  let calls = 0
  const importer = vi.fn((): Promise<{ default: Component }> => {
    calls += 1
    return calls <= failures ? Promise.reject(new Error('chunk failed to load')) : Promise.resolve({ default: BottomSheet as Component })
  })
  return importer
}

beforeAll(async () => {
  await loadContextMenuSurface()
  const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>
  if (typeof proto.showModal === 'function')
    return
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open')
  }
})

afterEach(() => {
  document.body.innerHTML = ''
  resetMenuPress()
  resetBottomSheetLoaderForTest()
  vi.restoreAllMocks()
})

function dialog(): HTMLDialogElement | null {
  return document.querySelector('dialog.astryx-bottom-sheet-dialog')
}

describe('按需加载的底部弹层加载失败', () => {
  it('dropdownMenu：弹层关回去，页面其余部分照常，开发构建警告一次，下一次打开重新加载', async () => {
    const importer = flakyImport(1)
    resetBottomSheetLoaderForTest(importer)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount({
      render: () => h('div', [
        h(DropdownMenu, { presentation: 'bottom-sheet', button: { label: 'Actions' } }, () => h(DropdownMenuItem, { label: 'Rename' })),
        h('p', { class: 'rest' }, 'Rest of the page'),
      ]),
    }, { attachTo: document.body })
    const menu = wrapper.findComponent(DropdownMenu)
    const trigger = document.querySelector<HTMLButtonElement>('.astryx-dropdown-menu-trigger > .astryx-button')!

    trigger.click()
    await flushPromises()
    expect(importer).toHaveBeenCalledTimes(1)
    expect(dialog()).toBeNull()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(menu.emitted('openChange')).toEqual([[true], [false]])
    expect(document.querySelector('.rest')?.textContent).toBe('Rest of the page')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0]?.[0])).toContain('bottom sheet could not load')

    trigger.click()
    await flushPromises()
    await vi.waitFor(() => expect(dialog()?.hasAttribute('open')).toBe(true))
    expect(importer).toHaveBeenCalledTimes(2)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
  })

  it('popover：底部弹层关回去，触发器下次按下重新加载', async () => {
    const importer = flakyImport(1)
    resetBottomSheetLoaderForTest(importer)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(Popover, {
      attachTo: document.body,
      props: { presentation: 'bottom-sheet', label: 'Details' },
      slots: { default: () => h('button', { type: 'button', class: 'open' }, 'Open'), content: () => h('p', 'Body') },
    })
    const trigger = document.querySelector<HTMLButtonElement>('.open')!

    trigger.click()
    await flushPromises()
    expect(dialog()).toBeNull()
    expect(wrapper.emitted('openChange')?.at(-1)).toEqual([false])

    trigger.click()
    await flushPromises()
    await vi.waitFor(() => expect(dialog()?.hasAttribute('open')).toBe(true))
    expect(importer).toHaveBeenCalledTimes(2)
  })

  it('加载时本来就关着的弹层不报告关闭', async () => {
    resetBottomSheetLoaderForTest(flakyImport(1))
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(DropdownMenu, {
      attachTo: document.body,
      props: { presentation: 'bottom-sheet', button: { label: 'Actions' } },
      slots: { default: () => h(DropdownMenuItem, { label: 'Rename' }) },
    })
    await flushPromises()
    expect(wrapper.emitted('openChange')).toBeUndefined()
  })

  it('contextMenu：下一次右键交给浏览器自己的菜单，再下一次重新加载面板', async () => {
    const importer = flakyImport(1)
    resetBottomSheetLoaderForTest(importer)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(ContextMenu, {
      attachTo: document.body,
      props: { label: 'Row actions', presentation: 'bottom-sheet' },
      slots: {
        default: () => h('button', { type: 'button' }, 'Target'),
        content: () => h(ContextMenuItem, { label: 'Copy' }),
      },
    })
    const target = document.querySelector<HTMLElement>('.astryx-context-menu-trigger')!
    function rightClick(): MouseEvent {
      target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse', button: 2 }))
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, detail: 1, clientX: 5, clientY: 5 })
      target.dispatchEvent(event)
      return event
    }

    expect(rightClick().defaultPrevented).toBe(true)
    await flushPromises()
    expect(dialog()).toBeNull()
    expect(wrapper.emitted('openChange')).toEqual([[true], [false]])

    const handedOff = rightClick()
    await flushPromises()
    expect(handedOff.defaultPrevented).toBe(false)
    expect(wrapper.emitted('openChange')).toHaveLength(2)
    expect(importer).toHaveBeenCalledTimes(1)

    expect(rightClick().defaultPrevented).toBe(true)
    await flushPromises()
    await vi.waitFor(() => expect(dialog()?.hasAttribute('open')).toBe(true))
    expect(importer).toHaveBeenCalledTimes(2)
  })
})
