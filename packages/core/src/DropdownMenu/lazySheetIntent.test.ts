import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { resetBottomSheetLoaderForTest } from '../BottomSheet/lazyBottomSheet.js'
import Popover from '../Popover/Popover.vue'
import DropdownMenu from './DropdownMenu.vue'

describe('lazy bottom sheet loading on first intent', () => {
  afterEach(() => {
    resetBottomSheetLoaderForTest()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('does not load DropdownMenu bottom sheet at render, and loads on mouse pointerenter', async () => {
    const loader = vi.fn(() => Promise.resolve({ default: { template: '<div class="stub-sheet"><slot /></div>' } }))
    resetBottomSheetLoaderForTest(loader)
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false,
      media: '',
      addEventListener: () => {},
      removeEventListener: () => {},
    })))

    const wrapper = mount(DropdownMenu, {
      attachTo: document.body,
      props: {
        presentation: 'bottom-sheet',
        button: { label: 'Actions' },
        items: [{ id: 'edit', label: 'Edit' }],
      },
    })
    await nextTick()
    expect(loader).not.toHaveBeenCalled()

    await wrapper.get('.astryx-dropdown-menu-trigger').trigger('pointerenter', { pointerType: 'mouse' })
    await nextTick()
    expect(loader).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('does not load Popover bottom sheet at render, loads on focusin, and ignores popover-only', async () => {
    const loader = vi.fn(() => Promise.resolve({ default: { template: '<div class="stub-sheet"><slot /></div>' } }))
    resetBottomSheetLoaderForTest(loader)
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false,
      media: '',
      addEventListener: () => {},
      removeEventListener: () => {},
    })))

    const popoverOnly = mount(Popover, {
      attachTo: document.body,
      props: { presentation: 'popover', label: 'Info' },
      slots: {
        default: () => h('button', 'Open'),
        content: () => h('div', 'Content'),
      },
    })
    await popoverOnly.get('.astryx-popover-trigger').trigger('focusin')
    await nextTick()
    expect(loader).not.toHaveBeenCalled()
    popoverOnly.unmount()

    const sheetPopover = mount(Popover, {
      attachTo: document.body,
      props: { presentation: 'bottom-sheet', label: 'Info' },
      slots: {
        default: () => h('button', 'Open'),
        content: () => h('div', 'Content'),
      },
    })
    await nextTick()
    expect(loader).not.toHaveBeenCalled()

    await sheetPopover.get('.astryx-popover-trigger').trigger('focusin')
    await nextTick()
    expect(loader).toHaveBeenCalledTimes(1)
    sheetPopover.unmount()
  })
})
