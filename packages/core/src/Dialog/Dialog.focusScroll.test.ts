import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import Dialog from './Dialog.vue'
import { ensureDialogModalApi } from './testUtils.js'

enableAutoUnmount(afterEach)
beforeAll(ensureDialogModalApi)

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('dialog focus return scrolling', () => {
  it('returns focus to the opener without scrolling the page', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const wrapper = mount(Dialog, {
      attachTo: document.body,
      props: { 'isOpen': false, 'aria-label': 'Settings' },
      slots: { default: () => h('button', { 'data-autofocus': '' }, 'Inside') },
    })
    await wrapper.setProps({ isOpen: true })

    const focus = vi.spyOn(opener, 'focus')
    await wrapper.setProps({ isOpen: false })

    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ preventScroll: true }))
    expect(document.activeElement).toBe(opener)
  })
})

describe('dialog focus return reveal', () => {
  async function closeWithOpener(opener: HTMLElement): Promise<ReturnType<typeof vi.fn>> {
    document.body.append(opener)
    opener.focus()
    const reveal = vi.fn()
    opener.scrollIntoView = reveal
    const wrapper = mount(Dialog, {
      attachTo: document.body,
      props: { 'isOpen': false, 'aria-label': 'Settings' },
      slots: { default: () => h('button', { 'data-autofocus': '' }, 'Inside') },
    })
    await wrapper.setProps({ isOpen: true })
    await wrapper.setProps({ isOpen: false })
    expect(document.activeElement).toBe(opener)
    return reveal
  }

  it('scrolls a Tab-stop opener just into view, to its nearest edge', async () => {
    const reveal = await closeWithOpener(document.createElement('button'))
    expect(reveal).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
  })

  it('does not scroll to an opener that is not a Tab stop', async () => {
    const region = document.createElement('main')
    region.tabIndex = -1
    const reveal = await closeWithOpener(region)
    expect(reveal).not.toHaveBeenCalled()
  })
})

describe('dialog entrance direction', () => {
  async function openFrom(props: Record<string, unknown>): Promise<ReturnType<typeof vi.spyOn>> {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const read = vi.spyOn(opener, 'getBoundingClientRect')
    const wrapper = mount(Dialog, {
      attachTo: document.body,
      props: { 'isOpen': false, 'aria-label': 'Settings', ...props },
      slots: { default: () => h('button', 'Inside') },
    })
    await wrapper.setProps({ isOpen: true })
    return read
  }

  it('reads the opener\'s position for an entrance that travels', async () => {
    expect(await openFrom({})).toHaveBeenCalled()
  })

  it('does not read the opener\'s position for a full-screen dialog', async () => {
    expect(await openFrom({ variant: 'fullscreen' })).not.toHaveBeenCalled()
  })

  it('does not read the opener\'s position under reduced motion, from the setting or a theme', async () => {
    const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
      matches: query.includes('reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }))
    expect(await openFrom({})).not.toHaveBeenCalled()
    matchMedia.mockRestore()
    document.body.innerHTML = ''
    document.documentElement.setAttribute('data-astryx-reduced-motion', '')
    try {
      expect(await openFrom({})).not.toHaveBeenCalled()
    }
    finally {
      document.documentElement.removeAttribute('data-astryx-reduced-motion')
    }
  })
})
